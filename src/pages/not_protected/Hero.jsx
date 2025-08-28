import img from '../../assets/heroImg.png';


export default function Hero() {
  return (
    <>
      <div className="bg-white h-screen flex justify-center items-center gap-36">
        
        <div className="flex">
          <ul className='flex flex-col gap-6 max-w-md text-start font-custom-inter '>
            <li className=' font-semibold text-5xl'>Automate your Excel tasks in days, not weeks</li>
            <li className='text-heroTextLight'>Stop wasting time on copy-paste. Create reports, clean data, and manage files automatically with ready-to-use templates.</li>
          </ul>
        </div>
        <div>
          <img src={img} alt="heroImg" />
        </div>
      </div>
    </>
  );
}
