// Bazada rasm "/images/body-pink.jpg" ko'rinishida turadi. Shu papkada bo'lsa Vite bergan manzil
// olinadi (build'da ham ishlaydi), bo'lmasa (https://, data:, public/) havola o'zi qaytadi.
const files = import.meta.glob('./images/*.{jpg,png,webp}', { eager: true, query: '?url', import: 'default' })

export const imageUrl = (src) => files[`.${src}`] ?? src
