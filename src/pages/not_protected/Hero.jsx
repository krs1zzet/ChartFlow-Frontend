import img from '../../assets/heroImg.png';
import { Link } from "react-router-dom";
import Button from '../../components/Button';

export default function Hero() {
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="min-h-[60vh] md:min-h-[calc(100vh-4rem)] flex flex-col-reverse md:flex-row items-center justify-center gap-10 md:gap-16 py-10 md:py-0">
          {/* Left / Text */}
          <div className="w-full max-w-2xl text-center md:text-left">
            <h1 className="font-semibold leading-tight text-3xl sm:text-4xl md:text-5xl text-gray-900">
              Automate your Excel tasks in days, not weeks
            </h1>

            <p className="mt-4 text-base sm:text-lg text-gray-600">
              Stop wasting time on copy-paste. Create reports, clean data, and manage files automatically with ready-to-use templates.
            </p>

            {/* Highlights (optional) */}
            <ul className="mt-6 space-y-2 text-sm sm:text-base text-gray-700">
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-gray-900" />
                No-code templates for common workflows
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-gray-900" />
                Clean, transform, and export in one place
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1 h-2 w-2 rounded-full bg-gray-900" />
                Built for teams and repeatable processes
              </li>
            </ul>

            {/* CTAs */}
            <div className="mt-8 flex flex-col sm:flex-row items-center md:items-start gap-3">
              <Button to="/signup">Get Started</Button>
              <Link
                to="/templates"
                className="px-4 py-2 rounded-xl text-gray-800 hover:text-gray-900 hover:bg-gray-100"
              >
                See Templates
              </Link>
            </div>
          </div>

          {/* Right / Image */}
          <div className="w-full max-w-md md:max-w-lg">
            <img
              src={img}
              alt="Excel automation preview"
              className="w-full h-auto select-none"
              draggable="false"
            />
          </div>
        </div>
      </div>
    </section>
  );
}
