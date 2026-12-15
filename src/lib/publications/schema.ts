// Validation du formulaire de publication — la même règle côté navigateur
// (retour immédiat) et côté serveur (seule autorité avec le RLS et les
// contraintes de la table).

import { z } from "zod";
import {
    CAPTION_MAX_LENGTH,
    GALLERY_MAX_PHOTOS,
    LOCATION_PRESETS,
    RECAP_MAX_LENGTH,
} from "@/lib/publications/model";

const localDateTime = z
    .string()
    .regex(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})?$/, "Date invalide.");

export const publicationFormSchema = z
    .object({
        kind: z.enum(["evenement", "formation"]),
        title: z
            .string()
            .trim()
            .min(3, "Le titre doit faire au moins 3 caractères.")
            .max(120, "Le titre ne doit pas dépasser 120 caractères."),
        description: z
            .string()
            .trim()
            .min(10, "La description doit faire au moins 10 caractères.")
            .max(280, "La description ne doit pas dépasser 280 caractères."),
        linkUrl: z
            .string()
            .trim()
            .max(2000, "Lien trop long.")
            .regex(/^(https:\/\/\S+)?$/, "Le lien doit commencer par https://"),
        linkLabel: z.string().trim().max(40, "40 caractères maximum."),
        startsAt: localDateTime,
        endsAt: localDateTime,
        location: z.enum(LOCATION_PRESETS, { error: "Choisissez « En ligne » ou « Présentiel »." }),
        isPublished: z.boolean(),
        isFeatured: z.boolean(),
        // Après l'événement (ignorés pour une formation).
        participation: z.enum(["", "organisateur", "intervenant", "participant", "partenaire"]),
        recap: z
            .string()
            .trim()
            .max(RECAP_MAX_LENGTH, `Le compte rendu ne doit pas dépasser ${RECAP_MAX_LENGTH} caractères.`)
            .refine((v) => v === "" || v.length >= 10, "Le compte rendu doit faire au moins 10 caractères."),
    })
    .superRefine((value, ctx) => {
        if (value.kind === "formation" && !value.linkUrl) {
            ctx.addIssue({
                code: "custom",
                path: ["linkUrl"],
                message: "Le lien est obligatoire pour une formation.",
            });
        }
        if (value.kind === "evenement" && !value.startsAt) {
            ctx.addIssue({
                code: "custom",
                path: ["startsAt"],
                message: "La date est obligatoire pour un événement.",
            });
        }
        if (value.endsAt && !value.startsAt) {
            ctx.addIssue({ code: "custom", path: ["endsAt"], message: "Indiquez d’abord une date de début." });
        }
        if (value.startsAt && value.endsAt && value.endsAt < value.startsAt) {
            ctx.addIssue({ code: "custom", path: ["endsAt"], message: "La fin doit suivre le début." });
        }
    });

export type PublicationFormValues = z.infer<typeof publicationFormSchema>;

/** Chemin d'une image déposée par l'équipe dans le bucket. */
const mediaPath = z.string().regex(/^publications\/[a-zA-Z0-9-]+\.(webp|jpe?g|png)$/, "Chemin d’image invalide.");

export const imagePathSchema = mediaPath.nullable();

/** Galerie dans l'ordre d'affichage. */
export const gallerySchema = z
    .array(
        z.object({
            path: mediaPath,
            legende: z
                .string()
                .trim()
                .max(CAPTION_MAX_LENGTH, `Légende : ${CAPTION_MAX_LENGTH} caractères maximum.`),
        }),
    )
    .max(GALLERY_MAX_PHOTOS, `${GALLERY_MAX_PHOTOS} photos maximum par événement.`)
    .refine((items) => new Set(items.map((i) => i.path)).size === items.length, "Photo en double dans la galerie.");

export type GalleryInput = z.infer<typeof gallerySchema>;

export const savePublicationSchema = z.object({
    id: z.uuid().optional(),
    values: publicationFormSchema,
    imagePath: imagePathSchema,
    gallery: gallerySchema,
});

export type SavePublicationInput = z.infer<typeof savePublicationSchema>;
