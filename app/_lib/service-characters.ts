import { User } from "@supabase/supabase-js";
import {
  ExistingCharacter,
  existingCharacterSchema,
  NewCharacter,
  newCharacterSchema,
} from "../_schemas/Character";
import { RequestResult } from "../_utils/return";
import { createClient } from "./supabase-client";

export async function getCharacters(
  userId: User["id"],
): Promise<ExistingCharacter[] | Error> {
  const supabase = createClient();

  const { data: characters, error } = await supabase
    .from("characters")
    .select("*")
    .eq("userId", userId);

  if (error) throw new Error("Could not fetch character list.");

  return characters;
}

export async function addCharacter(
  characterData: Omit<NewCharacter, "userId">,
): Promise<RequestResult> {
  const supabase = createClient();

  const userId = await supabase.auth
    .getUser()
    .then(({ data }) => data.user?.id);

  const newCharacter = {
    ...characterData,
    userId,
  };

  const parsed = newCharacterSchema.safeParse(newCharacter);

  if (!parsed.success) {
    throw new Error("Invalid input data");
  }

  const { data: parsedCharacterData } = parsed;

  const { error } = await supabase
    .from("characters")
    .insert(parsedCharacterData)
    .select();

  if (error?.code === "23505") {
    throw new Error("This display name is already taken.");
  }

  if (error) throw new Error("Could not add new character.");

  return {
    success: "Character created successfully.",
  };
}

export async function editCharacter(
  characterData: ExistingCharacter,
): Promise<RequestResult> {
  const parsed = existingCharacterSchema.safeParse(characterData);

  if (!parsed.success) {
    throw new Error("Invalid input data");
  }

  const { data: parsedCharacterData } = parsed;

  const supabase = await createClient();

  const { error } = await supabase
    .from("characters")
    .update(parsedCharacterData)
    .eq("id", parsedCharacterData.id);

  if (error?.code === "23505") {
    throw new Error("This display name is already taken.");
  }

  if (error) throw new Error("Could not edit character.");

  return {
    success: "Character edited successfully.",
  };
}

export async function setCharacterActive(
  characterId: ExistingCharacter["id"],
  isActive: ExistingCharacter["isActive"],
): Promise<RequestResult> {
  const supabase = createClient();

  const { error } = await supabase
    .from("characters")
    .update({ isActive })
    .eq("id", characterId);

  if (error)
    throw new Error(
      isActive
        ? "Could not restore character."
        : "Could not archive character.",
    );

  return {
    success: isActive
      ? "Character restored to active."
      : "Character moved to inactive.",
  };
}

export async function deleteCharacter(characterId: ExistingCharacter["id"]) {
  const supabase = createClient();

  const { error } = await supabase
    .from("characters")
    .delete()
    .eq("id", characterId);

  if (error) throw new Error("Could not delete character.");

  return {
    success: "Character deleted successfully.",
  };
}

// (supabase/migrations/20261220_character_sort_order.sql)
export async function reorderCharacters(
  ids: ExistingCharacter["id"][],
): Promise<number> {
  const supabase = createClient();

  const { data: updated, error } = await supabase.rpc("reorder_characters", {
    ids,
  });

  if (error) throw new Error("Could not save the character order.");

  return updated ?? 0;
}
