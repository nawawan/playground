import { Box } from "@mui/material";

export type ExternalLinksProps = {
  githubUrl: string;
  xUrl: string;
};

const externalLinkSx = { color: "text.secondary", textDecoration: "none", fontSize: 14 } as const;

export const ExternalLinks = (props: ExternalLinksProps) => {
  const { githubUrl, xUrl } = props;
  return (
    <>
      <Box component="a" href={githubUrl} target="_blank" rel="noopener noreferrer" sx={externalLinkSx}>
        GitHub
      </Box>
      <Box component="a" href={xUrl} target="_blank" rel="noopener noreferrer" sx={externalLinkSx}>
        X
      </Box>
    </>
  );
};

export default ExternalLinks;
