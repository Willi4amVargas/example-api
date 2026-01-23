import * as z from "zod";

// No añador el id porque es autogenerado por la base de datos
export const ProductSchema = z.object({
  code: z.string().length(4),
  description: z.string().length(3),
  price: z.number().min(1),
  coin: z.literal(["01", "02"]),
});

export const PartialProductSchema = ProductSchema.partial();
export type Product = z.infer<typeof ProductSchema>;
