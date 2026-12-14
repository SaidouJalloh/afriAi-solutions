// Validation du formulaire de publication — la même règle côté navigateur
// (retour immédiat) et côté serveur (seule autorité avec le RLS et les
// contraintes de la table).

import { z } from "zod";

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
        location: z
            .string()
            .trim()
            .min(1, "Indiquez un lieu (ou « En ligne »).")
            .max(120, "120 caractères maximum."),
        isPublished: z.boolean(),
        isFeatured: z.boolean(),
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

/** Chemin d'une image déposée par l'admin dans le bucket. */
export const imagePathSchema = z
    .string()
    .regex(/^publications\/[a-zA-Z0-9-]+\.(webp|jpe?g|png)$/, "Chemin d’image invalide.")
    .nullable();

export const savePublicationSchema = z.object({
    id: z.uuid().optional(),
    values: publicationFormSchema,
    imagePath: imagePathSchema,
});

export type SavePublicationInput = z.infer<typeof savePublicationSchema>;
