import { useTranslation } from "react-i18next";
import { BUILT_BY_ME, THOUGHT_BY_OTHERS } from "@/components/landing/example-looks";
import { MariachiFigure } from "@/components/mariachi/mariachi-figure";
import { SealedBox } from "@/components/vinyl/sealed-box";
import type { LoginVariant } from "@/lib/login-variant";

const PAIR = [
  { key: "mine", look: BUILT_BY_ME },
  { key: "others", look: THOUGHT_BY_OTHERS },
] as const;

/**
 * What stands on the lilac panel of the login, by what the person is coming to do. For the mariachi (and for anybody
 * who is just coming in) the two made-up figures every mariachi has; for the serenade, the crate of sealed discs.
 * They are examples, not anybody's data: the crate says nothing about how many discs there are.
 */
function LoginStage({ variant }: { variant: LoginVariant }) {
  const { t } = useTranslation();

  if (variant === "serenade") {
    return <SealedBox count={4} pending decorative className="max-w-[15rem] sm:max-w-[20rem]" />;
  }

  return (
    <div className="mx-auto grid max-w-[34rem] grid-cols-2 gap-2 sm:gap-6">
      {PAIR.map(({ key, look }) => (
        <figure key={key} className="flex flex-col items-center">
          {/* The caption says what it is: the drawing alone is decoration */}
          <MariachiFigure look={look} animate className="max-w-[8.5rem] sm:max-w-[210px]" />
          <figcaption className="mt-3 text-center font-display text-[1rem] leading-tight font-bold text-ink sm:text-[1.25rem]">
            {t(`mariachi.list.bothLabel.${key}`)}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}

export { LoginStage };
