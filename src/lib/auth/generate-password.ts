// Mot de passe provisoire lisible : 3 groupes de 4 caractères sans signes
// ambigus (0/O, 1/l/I), tirés avec crypto.getRandomValues (≈ 68 bits).

const ALPHABET = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

function randomIndex(max: number): number {
    // Rejet des valeurs hautes pour éviter le biais du modulo.
    const limit = Math.floor(256 / max) * max;
    const buffer = new Uint8Array(1);
    do {
        crypto.getRandomValues(buffer);
    } while (buffer[0] >= limit);
    return buffer[0] % max;
}

export function generateTemporaryPassword(): string {
    const groups = Array.from({ length: 3 }, () =>
        Array.from({ length: 4 }, () => ALPHABET[randomIndex(ALPHABET.length)]).join(""),
    );
    return groups.join("-");
}
