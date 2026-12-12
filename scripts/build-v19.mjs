import fs from 'node:fs';

const assets = new URL('../public/assets/', import.meta.url);
const previous = fs.readFileSync(new URL('index-v16.css', assets), 'utf8').replaceAll('\r\n', '\n');
const estimateFields = `
/* Give the selected service and its arrow separate space in both estimate forms. */
@media (max-width: 30rem) {
  .contact-page .grid:has(> .estimate-column) {
    grid-template-columns: minmax(0, 1fr);
  }
  #quote .p-12, .contact-page .estimate-form-box {
    margin-inline: clamp(-1.5rem, calc((100vw - 24rem) / 2), 0px);
    padding-inline: clamp(.5rem, calc((100vw - 20rem) / 4), 1.5rem);
  }
  #quote form select, .estimate-form-box select {
    padding-inline: .5rem 2rem;
  }
  #quote form select + svg, .estimate-form-box select + svg {
    right: .5rem;
  }
}
`;
fs.writeFileSync(new URL('index-v17.css', assets), previous + estimateFields);
