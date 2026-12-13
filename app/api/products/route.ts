import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

// Pour AFFICHER les prix sur le site
export async function GET() {
  const { data, error } = await supabase
    .from("products")
    .select("*")
    .order("id");

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json(data);
}

// Pour MODIFIER un prix depuis l'admin
export async function PUT(req: Request) {
  const { id, price } = await req.json();

  const { error } = await supabase
    .from("products")
    .update({ price: price })
    .eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}