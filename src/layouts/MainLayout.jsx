import React from "react";
import Header from "../sections/Header";
import Footer from "../sections/Footer";
import ExcelUpload from "../components/ExcelUpload";

export default function MainLayout({ children, title }) {
  return (
    <div>
      <Header />
      <div className="bg-white h-screen flex flex-col justify-center items-center">
        {children}
      </div>

      <Footer />
    </div>
  );
}
