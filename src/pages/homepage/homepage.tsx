import { Typography } from "@/components/typography/typography";
import { useState } from "react";
import styles from "./homepage.module.scss";
import { Button } from "@/components/button";

export function HomePage() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <div
      className={`${styles.container} ${
        theme === "light" ? styles.lightTheme : ""
      }`}
    >
      {/* Main Title */}
      <div className={styles.mainTitle}>HUMO Design System</div>

      {/* HUMO Color Pairings Section */}
      <section className={styles.colorPairingsSection}>
        <div className={styles.sectionTitle}>
          Color Pairings & Accessibility
        </div>

        <div className={styles.subsectionTitle}>
          {theme === "dark" ? "Dark Mode (Default)" : "Light Mode"} - Body
          Content
        </div>

        <div className={styles.colorGrid}>
          {/* Background + Text Pairings */}
          <div
            className={
              theme === "dark" ? styles.bgPrimary : styles.bgLightPrimary
            }
          >
            <Typography type="body" variant="primary" size="md" weight="medium">
              BG-PRIMARY + TEXT-PRIMARY
            </Typography>
            <Typography
              type="body"
              variant="secondary"
              size="sm"
              weight="regular"
            >
              Main background with primary text for body content
            </Typography>
          </div>

          <div
            className={
              theme === "dark" ? styles.bgSecondary : styles.bgLightSecondary
            }
          >
            <Typography type="body" variant="primary" size="md" weight="medium">
              BG-SECONDARY + TEXT-PRIMARY
            </Typography>
            <Typography
              type="body"
              variant="secondary"
              size="sm"
              weight="regular"
            >
              Secondary background for cards and sections
            </Typography>
          </div>

          <div
            className={
              theme === "dark" ? styles.bgTertiary : styles.bgLightTertiary
            }
          >
            <Typography type="body" variant="primary" size="md" weight="medium">
              BG-TERTIARY + TEXT-PRIMARY
            </Typography>
            <Typography
              type="body"
              variant="secondary"
              size="sm"
              weight="regular"
            >
              Tertiary background for subtle differentiation
            </Typography>
          </div>

          {/* Meta/Disabled States */}
          <div
            className={
              theme === "dark" ? styles.metaDisabled : styles.metaDisabledLight
            }
          >
            <Typography
              type="body"
              variant="secondary"
              size="md"
              weight="regular"
            >
              TEXT-SECONDARY - Meta/Disabled
            </Typography>
            <Typography
              type="body"
              variant="secondary"
              size="sm"
              weight="regular"
            >
              For disabled states and metadata
            </Typography>
          </div>
        </div>
      </section>

      {/* Typography Variants Section */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>Typography System</div>

        {/* HEADING TYPE */}
        <div className={styles.subsection}>
          <div className={styles.subsectionTitle}>
            Headings (Awesome Serif VAR)
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Extra Large - 72px</div>
            <Typography type="heading" variant="primary" size="xl">
              Heading Primary XL
            </Typography>
            <Typography type="heading" variant="secondary" size="xl">
              Heading Secondary XL (Italic)
            </Typography>
            <Typography type="heading" variant="italic" size="xl">
              Heading Italic XL
            </Typography>
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Large - 48px</div>
            <Typography type="heading" variant="primary" size="lg">
              Heading Primary LG
            </Typography>
            <Typography type="heading" variant="secondary" size="lg">
              Heading Secondary LG
            </Typography>
            <Typography type="heading" variant="italic" size="lg">
              Heading Italic LG
            </Typography>
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Medium - 36px</div>
            <Typography type="heading" variant="primary" size="md">
              Heading Primary MD
            </Typography>
            <Typography type="heading" variant="secondary" size="md">
              Heading Secondary MD
            </Typography>
            <Typography type="heading" variant="italic" size="md">
              Heading Italic MD
            </Typography>
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Small - 24px</div>
            <Typography type="heading" variant="primary" size="sm">
              Heading Primary SM
            </Typography>
            <Typography type="heading" variant="secondary" size="sm">
              Heading Secondary SM
            </Typography>
            <Typography type="heading" variant="italic" size="sm">
              Heading Italic SM
            </Typography>
          </div>
        </div>

        {/* BODY TYPE */}
        <div className={styles.subsection}>
          <div className={styles.subsectionTitle}>Body Text (Poppins)</div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Large - 18px</div>
            <Typography type="body" variant="primary" size="lg" weight="bold">
              Body Primary Bold LG - Key paragraphs, feature highlights
            </Typography>
            <Typography
              type="body"
              variant="primary"
              size="lg"
              weight="semibold"
            >
              Body Primary Semibold LG - Emphasized text
            </Typography>
            <Typography type="body" variant="primary" size="lg" weight="medium">
              Body Primary Medium LG - Lists, callouts
            </Typography>
            <Typography
              type="body"
              variant="primary"
              size="lg"
              weight="regular"
            >
              Body Primary Regular LG - Standard paragraphs for comfortable
              reading experiences across all devices and contexts.
            </Typography>
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Medium - 16px</div>
            <Typography type="body" variant="primary" size="md" weight="bold">
              Body Primary Bold MD - Secondary paragraphs, emphasis
            </Typography>
            <Typography
              type="body"
              variant="primary"
              size="md"
              weight="semibold"
            >
              Body Primary Semibold MD - Medium emphasis text
            </Typography>
            <Typography type="body" variant="primary" size="md" weight="medium">
              Body Primary Medium MD - Standard interface text
            </Typography>
            <Typography
              type="body"
              variant="primary"
              size="md"
              weight="regular"
            >
              Body Primary Regular MD - Default body text for most interface
              contexts and general usage.
            </Typography>
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Small - 14px</div>
            <Typography type="body" variant="secondary" size="sm" weight="bold">
              Body Secondary Bold SM - Captions, labels
            </Typography>
            <Typography
              type="body"
              variant="secondary"
              size="sm"
              weight="regular"
            >
              Body Secondary Regular SM - Supporting text, regular captions
            </Typography>
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Extra Small - 12px</div>
            <Typography type="body" variant="secondary" size="xs" weight="bold">
              Body Secondary Bold XS - Footnotes, disclaimers (bold)
            </Typography>
            <Typography
              type="body"
              variant="secondary"
              size="xs"
              weight="regular"
            >
              Body Secondary Regular XS - Fine print, regular footnotes
            </Typography>
          </div>
        </div>

        {/* MONO TYPE */}
        <div className={styles.subsection}>
          <div className={styles.subsectionTitle}>
            UI & Meta Text (Spline Sans Mono)
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Medium - 14px</div>
            <Typography type="mono" variant="bold" size="md">
              Mono Bold MD - Nav links, buttons
            </Typography>
            <Typography type="mono" variant="medium" size="md">
              Mono Medium MD - Secondary UI labels, helper text
            </Typography>
          </div>

          <div className={styles.sizeGroup}>
            <div className={styles.sizeTitle}>Small - 12px</div>
            <Typography type="mono" variant="bold" size="sm">
              Mono Bold SM - Tags, labels, timestamps
            </Typography>
            <Typography type="mono" variant="medium" size="sm">
              Mono Medium SM - Helper text, metadata
            </Typography>
          </div>
        </div>
      </section>

      {/* Accessibility Compliance Section */}
      <section className={styles.accessibilityDemo}>
        <div className={styles.sectionTitle}>Accessibility Compliance</div>
        <Typography type="body" variant="secondary" size="md" weight="regular">
          All color combinations meet WCAG 2.1 AA or AAA contrast standards
        </Typography>

        <div className={styles.contrastGrid}>
          <div
            className={`${styles.contrastCard} ${
              theme === "dark" ? styles.bgPrimary : styles.bgLightPrimary
            } ${styles.aaaCompliant}`}
          >
            <Typography type="body" variant="primary" size="md" weight="medium">
              Primary Text on Primary Background
            </Typography>
            <div className={styles.contrastRating}></div>
          </div>

          <div
            className={`${styles.contrastCard} ${
              theme === "dark"
                ? styles.bgAccentBrand
                : styles.bgLightAccentBrand
            } ${styles.aaCompliant}`}
          >
            <Typography type="body" variant="primary" size="md" weight="medium">
              Brand Accent Combination
            </Typography>
            <div className={styles.contrastRating}></div>
          </div>

          <div
            className={`${styles.contrastCard} ${
              theme === "dark" ? styles.bgSecondary : styles.bgLightSecondary
            } ${styles.aaaCompliant}`}
          >
            <Typography type="body" variant="primary" size="md" weight="medium">
              Secondary Background Pairing
            </Typography>
            <div className={styles.contrastRating}></div>
          </div>

          <div
            className={`${styles.contrastCard} ${
              theme === "dark"
                ? styles.textSecondary
                : styles.textLightSecondary
            } ${styles.aaCompliant}`}
          >
            <Typography
              type="body"
              variant="secondary"
              size="md"
              weight="medium"
            >
              Secondary Text Treatment
            </Typography>
            <div className={styles.contrastRating}></div>
          </div>
        </div>
      </section>

      {/* Recommended Pairings Section */}
      <section className={styles.section}>
        <div className={styles.sectionTitle}>
          Recommended Typography Pairings
        </div>

        <div className={styles.colorCard}>
          <Typography type="heading" variant="primary" size="xl">
            Large Impact Hero
          </Typography>
          <Typography type="body" variant="primary" size="lg" weight="regular">
            This pairing creates maximum visual impact for hero sections. The
            large serif heading commands attention while the readable body text
            provides clear supporting information.
          </Typography>
        </div>

        <div className={styles.colorCard}>
          <Typography type="heading" variant="italic" size="lg">
            Feature Highlight Section
          </Typography>
          <Typography type="body" variant="primary" size="md" weight="semibold">
            Using italic headings creates distinctive moments that draw
            attention while maintaining the sophisticated elegance that defines
            HUMO's brand voice.
          </Typography>
        </div>

        <div className={styles.colorCard}>
          <Typography type="heading" variant="primary" size="md">
            Card Component Title
          </Typography>
          <Typography
            type="body"
            variant="secondary"
            size="sm"
            weight="regular"
          >
            Perfect for card components where space is limited but clear
            hierarchy remains important for usability.
          </Typography>
        </div>
      </section>

      {/* Interactive Elements Demo */}
      <section className={styles.interactiveSection}>
        <div className={styles.sectionTitle}>Interactive Elements</div>

        <div style={{display: 'flex', gap: '15px'}}>
          <Button size="md" variant="primary">
            BUTTON
          </Button>
          <Button size="md" variant="primary" disabled>
            BUTTON
          </Button>
          <Button size="md" variant="secondary">
            BUTTON
          </Button>
          <Button size="md" href="youtube.com" variant="tertiary" as="link">
            BUTTON
          </Button>
          <Button size="sm" variant="primary">
            BUTTON
          </Button>
        </div>
      </section>
    </div>
  );
}
