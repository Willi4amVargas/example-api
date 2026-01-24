import { db } from "db";
import { ProductSchema, PartialProductSchema } from "@/validations";
import { corsOrigin } from ".";

// Esto obtiene todos los productos
export async function getProducts(req: Bun.BunRequest): Promise<Response> {
  try {
    const products = db.query("SELECT * FROM products;").all();
    return Response.json(products, { ...corsOrigin });
  } catch (error) {
    return new Response("Error obteniendo los productos", {
      status: 500,
      ...corsOrigin,
    });
  }
}

// Obtiene un producto por su ID
export async function getProduct(req: Bun.BunRequest<"/api/products/:id">) {
  try {
    const { id } = req.params;
    const product = db
      .query("SELECT * FROM products WHERE id = $id;")
      .get({ id });
    if (product) {
      return Response.json(product, { status: 200, ...corsOrigin });
    }
    return new Response("El Producto no existe", {
      status: 404,
      ...corsOrigin,
    });
  } catch (error) {
    console.error("Error obteniendo el producto:", error);
    return new Response("Error buscando el producto", {
      status: 500,
      ...corsOrigin,
    });
  }
}

// Crea un nuevo producto
export async function createProduct(req: Bun.BunRequest): Promise<Response> {
  try {
    const body = await req.json();
    const parseBody = ProductSchema.safeParse(body);

    if (!parseBody.success) {
      return Response.json(parseBody.error.issues, {
        status: 400,
        ...corsOrigin,
      });
    }

    const { code, description, price, coin } = parseBody.data;
    const newProduct = db
      .query(
        "INSERT INTO products (code, description, price, coin) VALUES (?, ?, ?, ?);",
      )
      .run(code, description, price, coin);
    return Response.json(
      {
        id: newProduct.lastInsertRowid,
        code,
        description,
        price,
        coin,
      },
      { status: 201, ...corsOrigin },
    );
  } catch (error) {
    console.error("Error creating product:", error);
    return new Response("Bad Request", { status: 400, ...corsOrigin });
  }
}

// Actualiza un producto existente
export async function updateProduct(
  req: Bun.BunRequest<"/api/products/:id">,
): Promise<Response> {
  try {
    const { id } = req.params;
    const body = await req.json();

    const parseBody = PartialProductSchema.safeParse(body);
    if (!parseBody.success) {
      return Response.json(parseBody.error.issues, {
        status: 400,
        ...corsOrigin,
      });
    }

    const existingProduct = db
      .query("SELECT * FROM products WHERE id = $id;")
      .get({ id });
    if (!existingProduct) {
      return new Response("Product not found", { status: 404, ...corsOrigin });
    }

    const setStatement = Object.keys(parseBody.data)
      .map((key) => `${key} = \$${key}`)
      .join(", ");

    db.prepare(`UPDATE products SET ${setStatement} WHERE id = $id;`).run({
      id,
      ...parseBody.data,
    });

    return Response.json(
      { id, ...parseBody.data },
      { status: 200, ...corsOrigin },
    );
  } catch (error) {
    return new Response("Bad Request", { status: 400, ...corsOrigin });
  }
}

// Elimina un producto por su ID
export async function deleteProduct(
  req: Bun.BunRequest<"/api/products/:id">,
): Promise<Response> {
  try {
    const { id } = req.params;

    const existingProduct = db
      .query("SELECT * FROM products WHERE id = $id;")
      .get({ id });
    if (!existingProduct) {
      return new Response("Product not found", { status: 404, ...corsOrigin });
    }

    db.query("DELETE FROM products WHERE id = $id;").run({ id });

    return Response.json(
      { message: `Product with id ${id} deleted`, ...existingProduct },
      { status: 200, ...corsOrigin },
    );
  } catch (error) {
    return new Response("Error deleting product", {
      status: 500,
      ...corsOrigin,
    });
  }
}
