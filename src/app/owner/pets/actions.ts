"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { createMyPet, setMyPetActive, updateMyPet } from "@/server/dal/pets";
import { fieldErrors, petSchema } from "@/lib/validation";
import { formValues, type ActionState } from "@/lib/action-state";

function isUniqueViolation(error: unknown) {
  return typeof error === "object" && error !== null && (error as { code?: string }).code === "P2002";
}

export async function savePetAction(petId: string | null, _prev: ActionState, formData: FormData): Promise<ActionState> {
  const values = formValues(formData);
  const parsed = petSchema.safeParse(values);
  if (!parsed.success) return { errors: fieldErrors(parsed.error), values };

  let id = petId;
  try {
    if (petId) {
      const updated = await updateMyPet(petId, parsed.data);
      if (!updated) return { message: "Pet not found.", values };
    } else {
      id = (await createMyPet(parsed.data)).id;
    }
  } catch (error) {
    if (isUniqueViolation(error)) {
      return { errors: { microchipNumber: "This microchip number is already registered." }, values };
    }
    throw error;
  }

  revalidatePath("/owner");
  redirect(`/owner/pets/${id}`);
}

export async function setPetActiveAction(petId: string, isActive: boolean): Promise<void> {
  await setMyPetActive(petId, isActive);
  revalidatePath(`/owner/pets/${petId}`);
  revalidatePath("/owner/pets");
}
