// Static JSON per gallery, fetched by the page only when someone asks for more photos
// or picks a filter, so big galleries don't weigh down the HTML.
import { groups } from '../../../../lib/groups.mjs';
import { galleriesOf, row } from '../../../../lib/gallery.mjs';

export function getStaticPaths() {
  return groups.flatMap((group) =>
    Object.entries(galleriesOf(group)).map(([gallery, photos]) => ({ params: { slug: group.slug, gallery }, props: { photos } })),
  );
}

export function GET({ props }) {
  return new Response(JSON.stringify(props.photos.map(row)), { headers: { 'Content-Type': 'application/json' } });
}
