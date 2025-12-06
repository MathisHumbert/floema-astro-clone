import prismic from "@prismicio/client";
import type { Document } from "@prismicio/client/types/documents";
import type {
  HomeData,
  AboutData,
  CollectionData,
  CollectionsData,
  ProductData,
  CollectionOrder,
} from "../types/prismic";

export function createClient() {
  return prismic.client(import.meta.env.PRISMIC_ENDPOINT, {
    accessToken: import.meta.env.PRISMIC_ACCESS_TOKEN,
  });
}

export const client = createClient();

export async function getHome(): Promise<Document<HomeData>> {
  return (await client.getSingle("home", {})) as Document<HomeData>;
}

export async function getAbout(): Promise<Document<AboutData>> {
  return (await client.getSingle("about", {})) as Document<AboutData>;
}

export async function getCollectionsData(): Promise<
  Document<CollectionData>[]
> {
  const { results } = (await client.query(
    prismic.Predicates.at("document.type", "collection"),
    {
      fetchLinks: "product.image, product.model",
    },
  )) as { results: Document<CollectionData>[] };

  return results;
}

export async function getCollections(): Promise<Document<CollectionData>[]> {
  const collectionsData = await getCollectionsData();

  const collectionsDoc = (await client.getSingle(
    "collections",
    {},
  )) as Document<CollectionsData>;
  const collectionsOrder = collectionsDoc.data.list;

  return collectionsOrder
    .map(({ collection }: CollectionOrder) => {
      return collectionsData.find((item) => item.uid === collection.uid);
    })
    .filter(
      (collection): collection is Document<CollectionData> =>
        collection !== undefined,
    );
}

export async function getProducts(): Promise<Document<ProductData>[]> {
  const { results } = (await client.query(
    prismic.Predicates.at("document.type", "product"),
    {
      fetchLinks: "collection.title",
      pageSize: 100,
    },
  )) as { results: Document<ProductData>[] };

  return results;
}

export async function getProductByUid(
  uid: string,
): Promise<Document<ProductData> | null> {
  const products = await getProducts();
  return products.find((product) => product.uid === uid) || null;
}
