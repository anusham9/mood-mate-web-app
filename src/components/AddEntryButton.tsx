import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

export const AddEntryButton = () => {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate("/new-entry");
  };

  return (
    <Button
      onClick={handleClick}
      className="h-12 px-6 bg-journal-accent hover:bg-journal-accent/90 text-white rounded-xl font-medium transition-all duration-200 hover:shadow-lg hover:shadow-journal-accent/25"
    >
      <Plus className="h-4 w-4 mr-2" />
      New Entry
    </Button>
  );
};