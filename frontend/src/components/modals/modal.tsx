import CreateRecipeModal from "@/components/modals/create-recipe-modal";
import EditRecipeModal from "@/components/modals/edit-recipe-modal";
import DeleteRecipeModal from "@/components/modals/delete-recipe-modal";
import RecipeModel from "@/components/modals/recipe-modal";
import GenerateMealPlanModal from "@/components/modals/generate-meal-plan-modal";
import SettingsModal from "./settings-modal";
import CreateLogEntryModal from "./create-log-entry-modal";
import DeleteLogEntryModal from "./delete-log-entry-modal";
import EditLogEntryModal from "./edit-log-entry-modal";

export const Modals = () => {
  return (
    <>
      <RecipeModel />
      <CreateRecipeModal />
      <EditRecipeModal />
      <DeleteRecipeModal />
      <CreateLogEntryModal />
      <EditLogEntryModal />
      <DeleteLogEntryModal />
      <GenerateMealPlanModal />
      <SettingsModal />
    </>
  );
};
