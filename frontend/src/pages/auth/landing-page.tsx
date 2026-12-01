import { LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FaApple } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { AUTH_ROUTES } from "@/routes/common/route-paths";

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="mb-6 flex flex-col gap-7 pt-5 pb-7 justify-start items-start">
      <div className="flex flex-col justify-start items-start gap-1">
        <p className="text-5xl">
          Discover and cook the latest trending recipes.
        </p>
      </div>

      <div className="flex flex-col gap-4 justify-start items-start">
        <div className="flex flex-row gap-3 justify-start">
          <Button type="submit" className="cursor-pointer" variant="outline">
            <FaApple className="h-3 w-3" />
            Mobile coming soon
          </Button>
          <Button type="submit" className="cursor-pointer" onClick={() => navigate(AUTH_ROUTES.LOGIN)}>
            <LayoutGrid className="h-3 w-3" />
            Browse recipes
          </Button>
        </div>

        <p className="text-sm text-muted-foreground text-left">
          New fresh recipes added every month.
        </p>
      </div>
    </div>
  );
};

export default LandingPage;

