"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import styles from "@/app/admin/admin.module.scss";
import EventCard from "@components/events/event-card/event-card";
import { savePublication } from "@/app/admin/actions";
import { createBrowserSupabase } from "@/lib/supabase/browser";
import { MEDIA_BUCKET, mediaPublicUrl } from "@/lib/supabase/config";
import {
    DEFAULT_LINK_LABEL,
    DEFAULT_LOCATION,
    LOCATION_PRESETS,
    isPresetLocation,
    isoToLocalInput,
    localInputToIso,
    toEventItem,
    type PublicationKind,
    type PublicationRow,
} from "@/lib/publications/model";
import { publicationFormSchema, type PublicationFormValues } from "@/lib/publications/schema";
import { ACCEPTED_IMAGE_TYPES, prepareImage, type PreparedImage } from "@/lib/publications/resize-image";

type ImageState =
    | { kind: "none" }
    | { kind: "existing"; path: string; url: string }
    | { kind: "new"; prepared: PreparedImage; url: string };

/** Valeur du choix « Autre lieu… » dans la liste (jamais enregistrée). */
const OTHER_LOCATION = "__autre__";

const KIND_OPTIONS: { value: PublicationKind; title: string; help: string }[] = [
    { value: "evenement", title: "Événement", help: "Conférence, atelier, rencontre — date obligatoire" },
    { value: "formation", title: "Formation", help: "Description + lien vers la formation (Academy ou autre)" },
];

function defaultsFrom(publication?: PublicationRow): PublicationFormValues {
    return {
        kind: publication?.kind ?? "evenement",
        title: publication?.title ?? "",
        description: publication?.description ?? "",
        linkUrl: publication?.link_url ?? "",
        linkLabel: publication?.link_label ?? "",
        startsAt: isoToLocalInput(publication?.starts_at ?? null),
        endsAt: isoToLocalInput(publication?.ends_at ?? null),
        location: publication?.location ?? DEFAULT_LOCATION,
        isPublished: publication?.is_published ?? false,
        isFeatured: publication?.is_featured ?? false,
    };
}

export default function PublicationForm({ publication }: { publication?: PublicationRow }) {
    const router = useRouter();
    const fileInput = useRef<HTMLInputElement>(null);
    const [image, setImage] = useState<ImageState>(() =>
        publication?.image_path
            ? { kind: "existing", path: publication.image_path, url: mediaPublicUrl(publication.image_path) }
            : { kind: "none" },
    );
    const [preparing, setPreparing] = useState(false);
    const otherLocationInput = useRef<HTMLInputElement | null>(null);
    const [locationChoice, setLocationChoice] = useState<string>(() => {
        const initial = publication?.location ?? DEFAULT_LOCATION;
        return isPresetLocation(initial) ? initial : OTHER_LOCATION;
    });

    const {
        register,
        handleSubmit,
        watch,
        setValue,
        formState: { errors, isSubmitting },
    } = useForm<PublicationFormValues>({
        resolver: zodResolver(publicationFormSchema),
        defaultValues: defaultsFrom(publication),
        mode: "onTouched",
    });

    const values = watch();

    // Libère l'aperçu local quand l'image change ou que la page se ferme.
    useEffect(() => {
        if (image.kind !== "new") return;
        return () => URL.revokeObjectURL(image.url);
    }, [image]);

    const previewItem = useMemo(
        () =>
            toEventItem(
                {
                    id: publication?.id ?? "apercu",
                    kind: values.kind,
                    title: values.title || "Titre de la publication",
                    description: values.description || "La description courte apparaîtra ici.",
                    link_url: values.linkUrl || null,
                    link_label: values.linkLabel || null,
                    starts_at: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.startsAt)
                        ? localInputToIso(values.startsAt)
                        : null,
                    ends_at: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(values.endsAt) ? localInputToIso(values.endsAt) : null,
                    location: values.location || DEFAULT_LOCATION,
                    is_featured: values.isFeatured,
                    imageUrl: image.kind === "none" ? null : image.url,
                },
                new Date(),
            ),
        [values, image, publication?.id],
    );

    function onChooseLocation(event: React.ChangeEvent<HTMLSelectElement>) {
        const choice = event.target.value;
        setLocationChoice(choice);
        if (choice === OTHER_LOCATION) {
            setValue("location", "", { shouldDirty: true });
            // Le champ apparaît au rendu suivant.
            requestAnimationFrame(() => otherLocationInput.current?.focus());
        } else {
            setValue("location", choice, { shouldDirty: true, shouldValidate: true });
        }
    }

    const { ref: locationRef, ...locationField } = register("location");

    async function onPickImage(event: React.ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        setPreparing(true);
        try {
            const prepared = await prepareImage(file);
            setImage({ kind: "new", prepared, url: URL.createObjectURL(prepared.blob) });
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Image illisible.");
        } finally {
            setPreparing(false);
        }
    }

    async function onSubmit(formValues: PublicationFormValues) {
        const supabase = createBrowserSupabase();
        let uploadedPath: string | null = null;
        let imagePath: string | null = image.kind === "existing" ? image.path : null;

        if (image.kind === "new") {
            uploadedPath = `publications/${crypto.randomUUID()}.${image.prepared.extension}`;
            const { error } = await supabase.storage.from(MEDIA_BUCKET).upload(uploadedPath, image.prepared.blob, {
                contentType: image.prepared.blob.type,
                cacheControl: "31536000",
                upsert: false,
            });
            if (error) {
                toast.error(`Envoi de la photo impossible : ${error.message}`);
                return;
            }
            imagePath = uploadedPath;
        }

        const result = await savePublication({ id: publication?.id, values: formValues, imagePath });

        if (!result.ok) {
            if (uploadedPath) await supabase.storage.from(MEDIA_BUCKET).remove([uploadedPath]);
            toast.error(result.error);
            return;
        }

        toast.success(publication ? "Modifications enregistrées." : "Publication créée.");
        router.push("/admin");
        router.refresh();
    }

    const descriptionLength = values.description?.trim().length ?? 0;
    const busy = isSubmitting || preparing;

    return (
        <div className={styles.formLayout}>
            <form onSubmit={handleSubmit(onSubmit)} className={`${styles.panel} ${styles.form}`} noValidate>
                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Type</legend>
                    <div className={styles.kindChoice}>
                        {KIND_OPTIONS.map((option) => (
                            <label
                                key={option.value}
                                className={`${styles.kindOption} ${values.kind === option.value ? styles.kindOptionActive : ""}`}
                            >
                                <input type="radio" value={option.value} {...register("kind")} />
                                <span className={styles.kindTitle}>{option.title}</span>
                                <span className={styles.kindHelp}>{option.help}</span>
                            </label>
                        ))}
                    </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Contenu</legend>

                    <div className={styles.field}>
                        <label htmlFor="title" className={styles.label}>
                            Titre
                        </label>
                        <input
                            id="title"
                            className={`${styles.input} ${errors.title ? styles.inputError : ""}`}
                            maxLength={120}
                            {...register("title")}
                        />
                        {errors.title && <p className={styles.error}>{errors.title.message}</p>}
                    </div>

                    <div className={styles.field}>
                        <label htmlFor="description" className={styles.label}>
                            Description courte
                        </label>
                        <textarea
                            id="description"
                            className={`${styles.input} ${styles.textarea} ${errors.description ? styles.inputError : ""}`}
                            {...register("description")}
                        />
                        <p className={styles.hint}>
                            <span>Deux ou trois phrases : elles s’affichent telles quelles sur la carte.</span>
                            <span className={descriptionLength > 280 ? styles.counterOver : ""}>{descriptionLength}/280</span>
                        </p>
                        {errors.description && <p className={styles.error}>{errors.description.message}</p>}
                    </div>

                    <div className={styles.field}>
                        <span className={styles.label}>
                            Photo <span className={styles.optional}>(facultative)</span>
                        </span>
                        <div className={styles.imagePicker}>
                            <div className={styles.imagePreview}>
                                {image.kind === "none" ? (
                                    <span className={styles.imageEmpty}>Aucune photo — un visuel aux couleurs du site sera affiché</span>
                                ) : (
                                    <Image src={image.url} alt="" fill sizes="192px" unoptimized={image.kind === "new"} />
                                )}
                            </div>
                            <div className={styles.imageActions}>
                                <div className={styles.imageButtons}>
                                    <button
                                        type="button"
                                        className={styles.secondaryButton}
                                        onClick={() => fileInput.current?.click()}
                                        disabled={busy}
                                    >
                                        {preparing ? "Préparation…" : image.kind === "none" ? "Choisir une photo" : "Remplacer"}
                                    </button>
                                    {image.kind !== "none" && (
                                        <button
                                            type="button"
                                            className={styles.dangerButton}
                                            onClick={() => setImage({ kind: "none" })}
                                            disabled={busy}
                                        >
                                            Retirer
                                        </button>
                                    )}
                                </div>
                                <span>JPEG, PNG ou WebP. Format paysage conseillé (3:2) ; l’image est allégée avant l’envoi.</span>
                                <input
                                    ref={fileInput}
                                    type="file"
                                    accept={ACCEPTED_IMAGE_TYPES.join(",")}
                                    className="sr-only"
                                    tabIndex={-1}
                                    aria-hidden
                                    onChange={onPickImage}
                                />
                            </div>
                        </div>
                    </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Lien</legend>
                    <div className={styles.fieldRow}>
                        <div className={styles.field}>
                            <label htmlFor="linkUrl" className={styles.label}>
                                Adresse du lien{" "}
                                {values.kind === "evenement" && <span className={styles.optional}>(facultatif)</span>}
                            </label>
                            <input
                                id="linkUrl"
                                type="url"
                                inputMode="url"
                                placeholder="https://academy.afriai.solutions/formations/…"
                                className={`${styles.input} ${errors.linkUrl ? styles.inputError : ""}`}
                                {...register("linkUrl")}
                            />
                            {errors.linkUrl && <p className={styles.error}>{errors.linkUrl.message}</p>}
                        </div>
                        <div className={styles.field}>
                            <label htmlFor="linkLabel" className={styles.label}>
                                Texte du bouton <span className={styles.optional}>(facultatif)</span>
                            </label>
                            <input
                                id="linkLabel"
                                placeholder={DEFAULT_LINK_LABEL[values.kind]}
                                maxLength={40}
                                className={`${styles.input} ${errors.linkLabel ? styles.inputError : ""}`}
                                {...register("linkLabel")}
                            />
                            {errors.linkLabel && <p className={styles.error}>{errors.linkLabel.message}</p>}
                        </div>
                    </div>
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Date et lieu</legend>
                    <div className={styles.fieldRow}>
                        <div className={styles.field}>
                            <label htmlFor="startsAt" className={styles.label}>
                                Début{" "}
                                {values.kind === "formation" && <span className={styles.optional}>(facultatif)</span>}
                            </label>
                            <input
                                id="startsAt"
                                type="datetime-local"
                                className={`${styles.input} ${errors.startsAt ? styles.inputError : ""}`}
                                {...register("startsAt")}
                            />
                            {errors.startsAt && <p className={styles.error}>{errors.startsAt.message}</p>}
                        </div>
                        <div className={styles.field}>
                            <label htmlFor="endsAt" className={styles.label}>
                                Fin <span className={styles.optional}>(facultative)</span>
                            </label>
                            <input
                                id="endsAt"
                                type="datetime-local"
                                className={`${styles.input} ${errors.endsAt ? styles.inputError : ""}`}
                                {...register("endsAt")}
                            />
                            {errors.endsAt && <p className={styles.error}>{errors.endsAt.message}</p>}
                        </div>
                    </div>
                    <p className={styles.hint}>
                        <span>
                            Heure de Dakar (GMT). Sans date de fin, l’événement passe dans « Passés » le lendemain.
                        </span>
                    </p>
                    <div className={styles.fieldRow}>
                        <div className={styles.field}>
                            <label htmlFor="locationChoice" className={styles.label}>
                                Lieu
                            </label>
                            <select
                                id="locationChoice"
                                value={locationChoice}
                                onChange={onChooseLocation}
                                className={`${styles.input} ${styles.select} ${
                                    errors.location && locationChoice !== OTHER_LOCATION ? styles.inputError : ""
                                }`}
                            >
                                {LOCATION_PRESETS.map((preset) => (
                                    <option key={preset} value={preset}>
                                        {preset}
                                    </option>
                                ))}
                                <option value={OTHER_LOCATION}>Autre lieu…</option>
                            </select>
                        </div>
                        {locationChoice === OTHER_LOCATION && (
                            <div className={styles.field}>
                                <label htmlFor="location" className={styles.label}>
                                    Précisez le lieu
                                </label>
                                <input
                                    id="location"
                                    placeholder="Ex. Dakar — Yeumbeul, Thiès…"
                                    maxLength={120}
                                    className={`${styles.input} ${errors.location ? styles.inputError : ""}`}
                                    {...locationField}
                                    ref={(element) => {
                                        locationRef(element);
                                        otherLocationInput.current = element;
                                    }}
                                />
                            </div>
                        )}
                    </div>
                    {errors.location && <p className={styles.error}>{errors.location.message}</p>}
                </fieldset>

                <fieldset className={styles.fieldset}>
                    <legend className={styles.legend}>Diffusion</legend>
                    <label className={styles.checkbox}>
                        <input type="checkbox" {...register("isPublished")} />
                        <span className={styles.checkboxText}>
                            <strong>Publier sur le site</strong>
                            <span className={styles.kindHelp}>Décoché : enregistré comme brouillon, invisible du public.</span>
                        </span>
                    </label>
                    <label className={styles.checkbox}>
                        <input type="checkbox" {...register("isFeatured")} />
                        <span className={styles.checkboxText}>
                            <strong>Mettre en avant sur l’accueil</strong>
                            <span className={styles.kindHelp}>
                                Les publications mises en avant (et publiées) passent en tête de la section d’accueil.
                            </span>
                        </span>
                    </label>
                </fieldset>

                <div className={styles.formFooter}>
                    <Link href="/admin" className={styles.secondaryButton}>
                        Annuler
                    </Link>
                    <button type="submit" className={styles.primaryButton} disabled={busy}>
                        {isSubmitting ? "Enregistrement…" : publication ? "Enregistrer" : "Créer la publication"}
                    </button>
                </div>
            </form>

            <aside className={styles.previewColumn} aria-label="Aperçu de la carte">
                <span className={styles.previewLabel}>Aperçu sur le site</span>
                <EventCard event={previewItem} />
            </aside>
        </div>
    );
}
