export default function Button({children}){
    return <button
                className="
  text-sm font-custom-inter font-bold 
  bg-gradient-to-r from-buttonBlue to-buttonIndigo text-white 
  rounded-full 
  py-2 px-6 
  shadow-md 
  hover:bg-white hover:text-button-bg hover:shadow-lg 
  transition-all duration-300
"
              >
                {children}
              </button>
}