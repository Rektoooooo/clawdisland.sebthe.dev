import { DownloadButton } from "./Buttons";
import { Container } from "./layout";
import { Logo } from "./Logo";

/** The header of a page other than the home page: the logo home and the download. 57px tall with its hairline. */
export function PageHeader() {
  return (
    <header className="border-b border-white/6 font-display">
      <Container className="flex h-14 items-center justify-between gap-4">
        <Logo href="/" />
        <DownloadButton size="sm" label="Download" />
      </Container>
    </header>
  );
}
