import { Link, Outlet } from "react-router-dom";
import { RecipesProvider } from "@/context/recipe-context";
import Header from "@/components/navigation/header";
import { ModalProvider } from "@/context/modal-context";
import Footer from "@/components/navigation/footer";
import { RecipeModalProvider } from "@/context/recipe-modal-context";

const AppLayout = () => {
  return (
    <RecipesProvider>
      <RecipeModalProvider>
        <ModalProvider>
          <div className="no-scrollbar border bg-background m-4 rounded-xl overflow-x-clip">
            <div className="flex flex-col px-5 md:px-10 lg:px-10 py-5 md:pt-8 pb-10 gap-3 max-w-[1600px] mx-auto">
              <Header />
              <Outlet />
              <Footer spaced />
            </div>
          </div>
        </ModalProvider>
      </RecipeModalProvider>
    </RecipesProvider>
  );
};

export default AppLayout;
