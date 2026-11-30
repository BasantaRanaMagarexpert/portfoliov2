/**
 * Optional pictures and links for the Projects and Certifications showcases.
 *
 * Nothing here changes your content: src/data/projects.js and src/data/certs.js are used exactly as they are.
 * This file only ADDS things that those files do not have. Everything is optional; an entry that is missing
 * simply shows the existing artwork / the certificate details instead.
 *
 * ---- Certificates -------------------------------------------------------------------------------
 * 1. Put the image of the certificate in  public/certificates/  (png, jpg or webp; the original, unedited file).
 * 2. Add a line below, keyed by the certificate's `id` from certs.js:
 *
 *      '7ccd4ebc-c560-40c5-a08e-6ba400fd1b78': {
 *        image: '/certificates/packet-tracer.png',
 *        url: 'https://...your public credential link...',   // optional: adds an "Open credential" button
 *      },
 *
 * The image is shown uncropped on a white mat, and visitors can zoom and pan it in the preview.
 *
 * ---- Projects -----------------------------------------------------------------------------------
 * Projects already have their own illustration. To use a real screenshot instead, put it in
 * public/projects/ and add, keyed by the project's `id` from projects.js:
 *
 *      'nexus-chat': {
 *        image: '/projects/nexus-chat.png',
 *        alt: 'Nexus Chat showing a conversation',   // describe the picture for screen readers
 *        status: 'Completed',                         // optional: replaces the automatic status label
 *      },
 */
export const CERT_MEDIA = {
  // Cisco Networking Academy
  '7ccd4ebc-c560-40c5-a08e-6ba400fd1b78': { image: '/certificates/packet-tracer.jpg' },
  '2a6aef3f-56a8-46b3-95f4-38cec06c9586': { image: '/certificates/operating-systems.jpg' },
  '6c563750-555b-4343-9752-e635d71a138c': { image: '/certificates/networking-devices.jpg' },
  '8b9eb50a-de0e-4d38-bdc6-5993ab58bd9e': { image: '/certificates/networking-basics.jpg' },
  // LinkedIn Learning (trimmed to the certificate card)
  'e3d88b4cf999440f14f76f0d5a64deef73d3808e855833aaa55af0afbfd9f2f3': { image: '/certificates/it-security.jpg' },
  '1384f7a5ed80fff4ba677b773ec0961fd2f41063b98f90c69b9e2938485559a5': { image: '/certificates/learning-dns.jpg' },
};

export const PROJECT_MEDIA = {};
