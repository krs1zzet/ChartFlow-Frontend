import Header from "../sections/Header";

import Footer from "../sections/Footer"

export default function ProtectedRoute({children}){
      
    return (
        <div className="main-layout">
          <Header/>
    
          <div>
            {children} 
          </div>
          
          <Footer/>
        </div>
      );



}