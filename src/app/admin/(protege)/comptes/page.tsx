import styles from "@/app/admin/admin.module.scss";
import { requireAdminRole } from "@/lib/auth/staff";
import { ROLE_LABEL, type StaffRole } from "@/lib/auth/roles";
import { createServiceClient, isServiceConfigured } from "@/lib/supabase/service";
import CreateAccountForm from "@/app/admin/(protege)/comptes/create-account-form";
import AccountActions from "@/app/admin/(protege)/comptes/account-actions";

export const metadata = { title: "Comptes" };

type Membre = {
    user_id: string;
    nom: string;
    role: StaffRole;
    doit_changer_mdp: boolean;
    created_at: string;
};

const dateFormat = new Intl.DateTimeFormat("fr-FR", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Africa/Dakar",
});

/** E-mail et dernière connexion viennent d'Auth (clé secrète, admin vérifié). */
async function authDetails() {
    const details = new Map<string, { email: string; lastSignIn: string | null }>();
    if (!isServiceConfigured()) return details;
    const { data, error } = await createServiceClient().auth.admin.listUsers({ perPage: 200 });
    if (error) {
        console.error("[admin/comptes] Lecture des comptes Auth impossible :", error.message);
        return details;
    }
    for (const user of data.users) {
        details.set(user.id, { email: user.email ?? "", lastSignIn: user.last_sign_in_at ?? null });
    }
    return details;
}

export default async function AccountsPage() {
    const staff = await requireAdminRole();
    const serviceReady = isServiceConfigured();

    // Le RLS laisse l'administrateur lire toute l'équipe.
    const { data, error } = await staff.supabase
        .from("membres")
        .select("user_id, nom, role, doit_changer_mdp, created_at")
        .order("role")
        .order("created_at");
    const membres = (data ?? []) as Membre[];
    const details = await authDetails();

    return (
        <>
            <div className={styles.pageHeader}>
                <div>
                    <h1 className={styles.pageTitle}>Comptes</h1>
                    <p className={styles.pageSubtitle}>
                        Les rédacteurs gèrent toutes les publications (créer, modifier, publier, mettre en avant,
                        supprimer). Seul l’administrateur gère les comptes.
                    </p>
                </div>
            </div>

            {!serviceReady && (
                <p role="alert" className={styles.loginError}>
                    La clé serveur <code>SUPABASE_SECRET_KEY</code> n’est pas configurée : la création et le retrait
                    de comptes sont indisponibles.
                </p>
            )}

            <section className={`${styles.panel} ${styles.form}`} aria-labelledby="new-account">
                <h2 id="new-account" className={styles.legend}>
                    Nouveau rédacteur
                </h2>
                <CreateAccountForm disabled={!serviceReady} />
            </section>

            <section className={styles.panel} aria-labelledby="team">
                <h2 id="team" className={`${styles.legend} px-4 pt-4`}>
                    Équipe ({membres.length})
                </h2>
                {error ? (
                    <p className={styles.emptyState} role="alert">
                        Lecture impossible : {error.message}
                    </p>
                ) : (
                    <ul className={styles.list}>
                        {membres.map((membre) => {
                            const detail = details.get(membre.user_id);
                            const isSelf = membre.user_id === staff.userId;
                            return (
                                <li key={membre.user_id} className={styles.accountRow}>
                                    <div className={styles.rowMain}>
                                        <p className={styles.rowTitle}>
                                            {membre.nom}
                                            {isSelf && <span className={styles.optional}> (vous)</span>}
                                        </p>
                                        <p className={styles.rowMeta}>{detail?.email ?? "—"}</p>
                                    </div>
                                    <div className={styles.rowStatus}>
                                        <span
                                            className={`${styles.chip} ${
                                                membre.role === "admin" ? styles.chipFeatured : styles.chipMuted
                                            }`}
                                        >
                                            {ROLE_LABEL[membre.role]}
                                        </span>
                                        {membre.doit_changer_mdp && (
                                            <span className={`${styles.chip} ${styles.chipDraft}`}>
                                                Mot de passe provisoire
                                            </span>
                                        )}
                                    </div>
                                    <p className={styles.rowDate}>
                                        {detail?.lastSignIn
                                            ? `Connecté le ${dateFormat.format(new Date(detail.lastSignIn))}`
                                            : "Jamais connecté"}
                                    </p>
                                    {membre.role === "redacteur" && serviceReady ? (
                                        <AccountActions
                                            userId={membre.user_id}
                                            nom={membre.nom}
                                            email={detail?.email ?? ""}
                                        />
                                    ) : (
                                        <span />
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </>
    );
}
