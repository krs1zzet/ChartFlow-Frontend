import img from '../../assets/GanntChart.png'

export default function MainPage() {
  return (
    <>
      <div className="flex justify-center items-center h-screen">
        <div className="flex flex-col space-y-6">
          <ul className="flex flex-row space-x-12 ">
            <li className='max-w-60  bg-stone-300'><img src={img} alt='GanntChart.png'></img></li>
            <li className='max-w-60  bg-stone-300'><img src={img} alt='GanntChart.png'></img></li>
            <li className='max-w-60  bg-stone-300'><img src={img} alt='GanntChart.png'></img></li>

          </ul>
          <ul className="flex flex-row space-x-12">
            <li className='max-w-60  bg-stone-300'><img src={img} alt='GanntChart.png'></img></li>
            <li className='max-w-60  bg-stone-300'><img src={img} alt='GanntChart.png'></img></li>
            <li className='max-w-60  bg-stone-300'><img src={img} alt='GanntChart.png'></img></li>
          </ul>
        </div>
      </div>
    </>
  );
}
