import { Box, Typography } from '@mui/material';
import { Fragment } from 'react';

interface ArticleBodyProps {
	body: string;
}

// Renders bold (**text**) spans within a line as inline elements, without
// touching innerHTML — article content is admin-authored but this still
// avoids ever parsing markdown into raw HTML.
const renderInline = (text: string) => {
	const parts = text.split(/(\*\*[^*]+\*\*)/g);
	return parts.map((part, index) => {
		if (part.startsWith('**') && part.endsWith('**')) {
			return (
				<Typography key={index} component="strong" sx={{ fontWeight: 700 }}>
					{part.slice(2, -2)}
				</Typography>
			);
		}
		return <Fragment key={index}>{part}</Fragment>;
	});
};

/**
 * Renders the small markdown subset article bodies actually use: paragraphs,
 * "## " subheadings, "- " bullet lists, and **bold** spans. Not a general
 * markdown parser — there's no authoring surface yet (FIN-60) beyond curated
 * seed content, so this only needs to cover what that content produces.
 */
export const ArticleBody = ({ body }: ArticleBodyProps) => {
	const blocks = body.trim().split(/\n\s*\n/);

	return (
		<Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
			{blocks.map((block, blockIndex) => {
				const trimmed = block.trim();
				const lines = trimmed.split('\n').map((line) => line.trim());

				if (trimmed.startsWith('## ')) {
					return (
						<Typography key={blockIndex} variant="h4" sx={{ fontWeight: 700 }}>
							{trimmed.slice(3)}
						</Typography>
					);
				}

				if (lines.every((line) => line.startsWith('- '))) {
					return (
						<Box key={blockIndex} component="ul" sx={{ m: 0, pl: 3, display: 'flex', flexDirection: 'column', gap: 1 }}>
							{lines.map((line, lineIndex) => (
								<Typography key={lineIndex} component="li" variant="body1" sx={{ lineHeight: 1.7 }}>
									{renderInline(line.slice(2))}
								</Typography>
							))}
						</Box>
					);
				}

				return (
					<Typography key={blockIndex} variant="body1" sx={{ lineHeight: 1.7 }}>
						{renderInline(lines.join(' '))}
					</Typography>
				);
			})}
		</Box>
	);
};
