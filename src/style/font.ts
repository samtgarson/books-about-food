import localFont from 'next/font/local'

const allo = localFont({
  src: [
    {
      path: '../../public/fonts/AlloSharp-Regular.woff2',
      weight: '400',
      style: 'normal'
    },
    {
      // SemiBold, as Allo's Medium is too light for our labels and names
      path: '../../public/fonts/AlloSharp-SemiBold.woff2',
      weight: '500',
      style: 'normal'
    }
  ],
  variable: '--font-allo'
})

export const fontClassname = `${allo.variable}`
