import Header from "../sections/Header";

import Footer from "../sections/Footer"

export default function ProtectedRoute({children}){
      
    return (
        <div className="main-layout">
          <Header/>
    
          <div className="content max-h-screen]">
            {children} {/* This is where the content of the routes will be rendered */}
          </div>
          
          <Footer/>
        </div>
      );



}