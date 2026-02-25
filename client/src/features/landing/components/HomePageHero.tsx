import { Button, Highlight } from "./Button";
import { Hero, HeroSubtitle, HeroTitle } from "./Hero";
import { HeroImage } from "./HeroImage";
import { ChevronIcon } from "./icons/chevron";
import ShimmerButton from "@/components/ui/shimmer-button";

export const HomePageHero = () => {
  return (
    <Hero>
      <ShimmerButton className="translate-y-[-1rem] animate-fade-in opacity-0 mx-auto">
        <span>Say goodbye to manual expense tracking</span>
        <Highlight>→</Highlight>
      </ShimmerButton>
      <HeroTitle className="translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:200ms]">
        Your AI-powered
        <br className="hidden md:block" /> financial assistant
      </HeroTitle>
      <HeroSubtitle className="translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:400ms]">
        Just speak or snap a photo of your expenses.
        <br className="hidden md:block" /> Let our AI handle the rest while you
        focus on your goals.
      </HeroSubtitle>
      <Button
        href="/sign-up"
        intent="primary"
        size="lg"
        className="translate-y-[-1rem] animate-fade-in opacity-0 [--animation-delay:600ms]"
      >
        Try it free
        <Highlight>
          <ChevronIcon fill="currentColor" />
        </Highlight>
      </Button>
      <HeroImage />
    </Hero>
  );
};
