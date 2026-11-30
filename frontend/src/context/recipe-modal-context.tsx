import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";

interface RecipeModalDataType {
  recipeId?: string;
  recipeTitle?: string;
}

/**
 * Recipe Modal Context Type
 * */
interface RecipeModalContextType {
  isOpen: boolean;
  data: RecipeModalDataType | null;
  onOpen: (data?: RecipeModalDataType) => void;
  onClose: () => void;
}

const RecipeModalContext = createContext<RecipeModalContextType | undefined>(undefined);

export const RecipeModalProvider = ({ children }: { children: ReactNode }) => {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [data, setData] = useState<RecipeModalDataType>({});

  const onOpen = (data: RecipeModalDataType = {}) => {
    setIsOpen(true);
    setData(data)
  };

  const onClose = () => {
    setIsOpen(false);
    setData({})
  };

  return (
    <RecipeModalContext.Provider value={{ isOpen, data, onOpen, onClose }}>
      {children}
    </RecipeModalContext.Provider>
  );
};

export const useRecipeModal = () => {
  const context = useContext(RecipeModalContext);

  if (!context) {
    throw new Error("useRecipeModal must be used within an RecipeModalProvider");
  }

  return context;
};
