import { getSupabaseAdmin } from "@/lib/server/supabase";

export type QuotaGroupKey = "crossfit" | "boxing" | "private-lesson";

export type QuotaSetting = {
  groupKey: QuotaGroupKey;
  groupName: string;
  totalCapacity: number;
  filledCount: number;
};

type QuotaRow = {
  group_key: QuotaGroupKey;
  group_name: string;
  total_capacity: number | string;
  filled_count: number | string;
};

const QUOTA_ORDER: QuotaGroupKey[] = ["crossfit", "boxing", "private-lesson"];

const DEFAULT_QUOTAS: QuotaSetting[] = [
  {
    groupKey: "crossfit",
    groupName: "Atletik Performans",
    totalCapacity: 18,
    filledCount: 14,
  },
  {
    groupKey: "boxing",
    groupName: "Boks Grubu",
    totalCapacity: 12,
    filledCount: 9,
  },
  {
    groupKey: "private-lesson",
    groupName: "Ozel Ders",
    totalCapacity: 8,
    filledCount: 5,
  },
];

function getDefaultByKey(groupKey: QuotaGroupKey) {
  return DEFAULT_QUOTAS.find((item) => item.groupKey === groupKey) ?? DEFAULT_QUOTAS[0];
}

function toQuotaSetting(row: QuotaRow): QuotaSetting {
  const fallbackName = getDefaultByKey(row.group_key).groupName;
  const rawName = String(row.group_name || fallbackName).trim();
  const normalizedName =
    row.group_key === "crossfit" && /crossfit/i.test(rawName)
      ? "Atletik Performans"
      : row.group_key === "private-lesson" && /Ã|özel|ozel/i.test(rawName)
      ? "Ozel Ders"
      : rawName;

  return {
    groupKey: row.group_key,
    groupName: normalizedName || fallbackName,
    totalCapacity: Number(row.total_capacity),
    filledCount: Number(row.filled_count),
  };
}

function toQuotaRow(setting: QuotaSetting) {
  return {
    group_key: setting.groupKey,
    group_name: setting.groupName.trim(),
    total_capacity: setting.totalCapacity,
    filled_count: setting.filledCount,
  };
}

function normalizeQuotaInput(input: QuotaSetting[]) {
  const map = new Map<QuotaGroupKey, QuotaSetting>();
  input.forEach((item) => {
    map.set(item.groupKey, item);
  });

  return QUOTA_ORDER.map((groupKey) => {
    const fallback = getDefaultByKey(groupKey);
    const item = map.get(groupKey) ?? fallback;
    const totalCapacity = Number(item.totalCapacity);
    const filledCount = Number(item.filledCount);

    if (!Number.isFinite(totalCapacity) || totalCapacity < 1) {
      throw new Error(`${fallback.groupName} için toplam kontenjan 1 veya daha büyük olmalı.`);
    }

    if (!Number.isFinite(filledCount) || filledCount < 0) {
      throw new Error(`${fallback.groupName} için dolu kontenjan negatif olamaz.`);
    }

    if (filledCount > totalCapacity) {
      throw new Error(`${fallback.groupName} için dolu sayısı toplam kontenjandan büyük olamaz.`);
    }

    return {
      groupKey,
      groupName: item.groupName?.trim() || fallback.groupName,
      totalCapacity,
      filledCount,
    };
  });
}

async function upsertDefaultRows() {
  const supabase = getSupabaseAdmin();
  await supabase
    .from("quota_settings")
    .upsert(DEFAULT_QUOTAS.map((item) => toQuotaRow(item)), { onConflict: "group_key" });
}

export async function getQuotaSettings() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("quota_settings")
    .select("group_key,group_name,total_capacity,filled_count");

  if (error) {
    if (error.code === "42P01") {
      return DEFAULT_QUOTAS;
    }
    throw new Error("Kontenjan ayarlari getirilemedi.");
  }

  const rows = (data ?? []) as QuotaRow[];
  const rowMap = new Map<QuotaGroupKey, QuotaRow>();
  rows.forEach((row) => {
    rowMap.set(row.group_key, row);
  });

  const quotas = QUOTA_ORDER.map((groupKey) => {
    const row = rowMap.get(groupKey);
    if (!row) {
      return getDefaultByKey(groupKey);
    }
    return toQuotaSetting(row);
  });

  if (rows.length < QUOTA_ORDER.length) {
    await upsertDefaultRows();
  }

  return quotas;
}

export async function saveQuotaSettings(input: QuotaSetting[]) {
  const normalized = normalizeQuotaInput(input);
  const supabase = getSupabaseAdmin();

  const { error } = await supabase
    .from("quota_settings")
    .upsert(normalized.map((item) => toQuotaRow(item)), { onConflict: "group_key" });

  if (error) {
    if (error.code === "42P01") {
      throw new Error(
        "quota_settings tablosu bulunamadi. README'deki Supabase SQL adimini uygulayin."
      );
    }
    throw new Error("Kontenjan ayarlari kaydedilemedi.");
  }

  return getQuotaSettings();
}


