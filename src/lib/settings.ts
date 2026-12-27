import "server-only";
import { getPrisma } from "./db";

export interface StoreSettings {
  nayapayNumber: string;
  accountTitle: string;
  codSurcharge: number;
  homeCity: string;
}

const DEFAULTS: StoreSettings = {
  nayapayNumber: "0317-0002289",
  accountTitle: "Apex Shoes",
  codSurcharge: 300,
  homeCity: "Karachi",
};

export async function getSettings(): Promise<StoreSettings> {
  const prisma = getPrisma();
  const row = await prisma.settings.upsert({
    where: { id: "default" },
    create: { id: "default", ...DEFAULTS },
    update: {},
  });
  return {
    nayapayNumber: row.nayapayNumber,
    accountTitle: row.accountTitle,
    codSurcharge: row.codSurcharge,
    homeCity: row.homeCity,
  };
}

export async function updateSettings(input: StoreSettings): Promise<StoreSettings> {
  const row = await getPrisma().settings.upsert({
    where: { id: "default" },
    create: { id: "default", ...input },
    update: input,
  });
  return {
    nayapayNumber: row.nayapayNumber,
    accountTitle: row.accountTitle,
    codSurcharge: row.codSurcharge,
    homeCity: row.homeCity,
  };
}
