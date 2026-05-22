import crypto from "node:crypto";
import { getSupabaseAdmin } from "@/lib/server/supabase";

export type PaymentType = "monthly" | "full";

export type MemberRecord = {
  id: string;
  name: string;
  phone: string;
  startDate: string;
  endDate: string;
  feeAmount: number;
  paymentType: PaymentType;
  lastPaymentDate: string;
  totalCollected: number;
  createdAt: string;
};

export type CreateMemberInput = {
  name: string;
  phone: string;
  startDate: string;
  endDate: string;
  feeAmount: number;
  paymentType: PaymentType;
  lastPaymentDate: string;
};

function parseDateString(value: string) {
  const parts = value.split("-").map(Number);
  if (parts.length !== 3 || parts.some((item) => Number.isNaN(item))) {
    return null;
  }
  return { year: parts[0], month: parts[1], day: parts[2] };
}

function compareDateStrings(a: string, b: string) {
  const first = parseDateString(a);
  const second = parseDateString(b);
  if (!first || !second) {
    return 0;
  }
  const firstValue = new Date(first.year, first.month - 1, first.day).getTime();
  const secondValue = new Date(second.year, second.month - 1, second.day).getTime();
  return firstValue - secondValue;
}

function formatDateToInput(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

type MemberRow = {
  id: string;
  name: string;
  phone: string;
  start_date: string;
  end_date: string;
  fee_amount: string | number;
  payment_type: PaymentType;
  last_payment_date: string;
  total_collected: string | number;
  created_at: string | Date;
};

function toIsoString(value: string | Date) {
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? new Date().toISOString() : date.toISOString();
}

function toMemberRecord(row: MemberRow): MemberRecord {
  return {
    id: String(row.id),
    name: String(row.name),
    phone: String(row.phone),
    startDate: String(row.start_date),
    endDate: String(row.end_date),
    feeAmount: Number(row.fee_amount),
    paymentType: row.payment_type === "full" ? "full" : "monthly",
    lastPaymentDate: String(row.last_payment_date),
    totalCollected: Number(row.total_collected),
    createdAt: toIsoString(row.created_at),
  };
}

export async function getMembers() {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    throw new Error("Uyeler getirilemedi.");
  }

  return (data as MemberRow[]).map((row) => toMemberRecord(row));
}

export async function addMember(input: CreateMemberInput) {
  const name = input.name.trim();
  const phone = input.phone.trim();

  if (
    name.length < 2 ||
    !phone ||
    !input.startDate ||
    !input.endDate ||
    !Number.isFinite(input.feeAmount) ||
    input.feeAmount <= 0
  ) {
    throw new Error("Lutfen tum alanlari dogru doldur.");
  }

  if (compareDateStrings(input.endDate, input.startDate) < 0) {
    throw new Error("Bitis tarihi baslangictan once olamaz.");
  }

  const id = crypto.randomUUID();
  const lastPaymentDate =
    input.paymentType === "monthly" ? input.lastPaymentDate || input.startDate : input.endDate;

  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("members")
    .insert({
      id,
      name,
      phone,
      start_date: input.startDate,
      end_date: input.endDate,
      fee_amount: input.feeAmount,
      payment_type: input.paymentType,
      last_payment_date: lastPaymentDate,
      total_collected: input.feeAmount,
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error("Uye kaydi olusturulamadi.");
  }

  return toMemberRecord(data as MemberRow);
}

export async function collectMonthlyById(memberId: string) {
  const supabase = getSupabaseAdmin();
  const { data: existing, error: existingError } = await supabase
    .from("members")
    .select("id,payment_type,fee_amount,total_collected")
    .eq("id", memberId)
    .maybeSingle();

  if (existingError) {
    throw new Error("Uye kaydi kontrol edilemedi.");
  }

  if (!existing) {
    return null;
  }

  if (existing.payment_type !== "monthly") {
    throw new Error("Bu uye aylik odeme planinda degil.");
  }

  const updatedTotal = Number(existing.total_collected) + Number(existing.fee_amount);
  const { data: updated, error: updateError } = await supabase
    .from("members")
    .update({
      last_payment_date: formatDateToInput(new Date()),
      total_collected: updatedTotal,
    })
    .eq("id", memberId)
    .select("*")
    .single();

  if (updateError || !updated) {
    throw new Error("Odeme kaydi guncellenemedi.");
  }

  return toMemberRecord(updated as MemberRow);
}

export async function deleteMemberById(memberId: string) {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("members")
    .delete()
    .eq("id", memberId)
    .select("id");

  if (error) {
    throw new Error("Uye kaydi silinemedi.");
  }

  return (data?.length ?? 0) > 0;
}
