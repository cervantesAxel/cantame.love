import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

/** "Crear historia de Instagram": before the opening it makes the invitation to dedicate a song */
function StoryButton({ onClick }: { onClick: () => void }) {
  const { t } = useTranslation();
  return (
    <Button type="button" variant="link" size="text" className="px-0" onClick={onClick}>
      {t("dashboard.hero.story")}
    </Button>
  );
}

export { StoryButton };
