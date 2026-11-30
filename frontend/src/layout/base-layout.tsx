
import Footer from "@/components/navigation/footer";
import RecipeCardTemplate from "@/components/recipe/recipe-card-template";
import { shuffledRecipes } from "@/data/featured-recipes";
import { Link, Outlet } from "react-router-dom";

const BaseLayout = () => {
  return (
    <div className="h-svh w-full p-4 overflow-hidden">
      <div className="relative flex h-full w-full flex-col overflow-hidden rounded-xl border bg-background">

        {/* Main content */}
        <div className="relative z-10 flex flex-col px-5 md:px-10 py-5 md:pt-8 pb-10 gap-5 md:gap-6 max-w-[1600px] mx-auto h-full w-full">

          <header className="flex justify-center gap-2 md:justify-start">
            <div className="flex flex-row items-center gap-3">
              <img src="/favicon.svg" alt="Chef Hat" className="w-8 h-8" />
              <Link to="/" className="text-xl font-semibold dark:text-white">
                Cook<span className="text-primary">book</span>
              </Link>
            </div>
          </header>

          <main className="flex flex-1 min-h-0">
            <div className="w-1/2 flex items-center justify-center pb-10">
              <Outlet />
            </div>
          </main>
          
          <Footer />
        </div>

        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute inset-0 pointer-events-none overflow-hidden">

            <div className="absolute right-[-25px] top-[25%] -translate-y-1/2 -rotate-8 hidden xl:grid grid-cols-2 grid-rows-4 gap-6 opacity-90">

              {shuffledRecipes.map((recipe, index) => (
                <RecipeCardTemplate
                  key={recipe.title}
                  id={`0${index + 1}`}
                  title={recipe.title}
                  subtitle={recipe.subtitle}
                  imageUrl={recipe.imageUrl}
                  difficulty={recipe.difficulty}
                  cuisine={recipe.cuisine}
                  cookTime={recipe.cookTime}
                  calories={recipe.calories}
                  bookmarked={false}
                />
              ))}

            </div>
          </div>
        </div>
      </div>

    </div>
  );
};

export default BaseLayout;
