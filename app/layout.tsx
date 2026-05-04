// import { Inter } from "next/font/google";
// import { ToastContainer } from "react-toastify";
// import "./globals.css";
// import type { Metadata } from "next";
// import { AuthProvider } from "@/context/authContext";

// const inter = Inter({ subsets: ["latin"] });


// export const metadata: Metadata = {
//   title: "Gracewell Hospital",
//   description: "Book appointments and manage your health easily",
// };

// export default function RootLayout({
//   children,
// }: {
//   children: React.ReactNode;
// }) {
//   return (
//     <html lang="en">
//       <body className={`${inter.className} bg-[#F8FAFC] text-[#0F172A]`}>
//         <AuthProvider>
//           <ToastContainer 
//             position="top-right" 
//             autoClose={1000} 
//             theme="light" 
//           />
//           {children}
//         </AuthProvider>
//       </body>
//     </html>
//   );
// }


import { Inter } from "next/font/google";
import { ToastContainer } from "react-toastify";
import "./globals.css";
import type { Metadata } from "next";
import { AuthProvider } from "@/context/authContext";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Gracewell Hospital",
  description: "Book appointments and manage your health easily",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-[#F8FAFC] text-[#0F172A]`}>
        <AuthProvider>
          <ToastContainer
            position="top-right"
            autoClose={1000}
            theme="light"
          />
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}