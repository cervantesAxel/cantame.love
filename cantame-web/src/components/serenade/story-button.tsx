import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";

/**
 * "Crear historia de Instagram": before the opening it makes the invitation to dedicate a song.
 * A text link on a wide screen; on a phone the pill that goes beside "Compartir".
 */
function StoryButton({ onClick, variant = "link" }: { onClick: () => void; variant?: "link" | "soft" }) {
  const { t } = useTranslation();
  return variant === "soft" ? (
    <Button type="button" variant="soft" onClick={onClick}>
      {t("dashboard.hero.storyShort")}
    </Button>
  ) : (
    <Button type="button" variant="link" size="text" className="px-0" onClick={onClick}>
      {t("dashboard.hero.story")}
    </Button>
  );
}

export { StoryButton };
