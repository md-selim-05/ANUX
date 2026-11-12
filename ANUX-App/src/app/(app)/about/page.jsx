
import AboutPageMatterComponents from '@/components/AboutPageMatterComponents';
import { Button } from '@/components/ui/button';
import {
  Github,
  Linkedin,
  LaptopMinimalCheck,
  Mail,
} from 'lucide-react';
import Link from 'next/link';

export default function Page() {
  return (
    <div className="w-full h-[calc(100vh-3rem)] py-10 px-20">
      <h3 className="text-2xl text-gray-500 font-semibold">
        Welcome
      </h3>

      <h1 className="text-4xl my-4">
        ANUX Explore
      </h1>

      <h1 className="text-4xl">
        Hello, Everyone!
      </h1>

      <h3 className="my-4 text-2xl">
        We are <span className="font-semibold">DevWorld</span>.
        Welcome to ANUX!
      </h3>

      <p className="my-4 text-lg w-[80%] dark:text-gray-400">
        We are a team of passionate developers who believe in
        building technology that makes a difference. ANUX is
        our collaborative effort to create an innovative,
        student-focused platform that helps learners set goals,
        build skills, and track their progress. From planning
        and designing to development and implementation, every
        part of this project reflects our team's dedication,
        creativity, and continuous learning. Explore our work,
        connect with us, and feel free to share your feedback.
        We hope you enjoy experiencing ANUX!
      </p>

      <div className="flex gap-4 mt-8 flex-wrap">

        <Link
          href="https://github.com/md-selim-05"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Button variant="outline"
            className="rounded-full cursor-pointer text-base h-11 w-32">
            <Github className="w-5 h-5" />
            Github
          </Button>
        </Link>

        <Link href="#" target="_blank">
          <Button variant="outline"
            className="rounded-full cursor-pointer text-base h-11 w-32">
            <Linkedin className="w-5 h-5" />
            LinkedIn
          </Button>
        </Link>

        <Link href="#" target="_blank">
          <Button variant="outline"
            className="rounded-full cursor-pointer text-base h-11 w-32">
            <LaptopMinimalCheck className="w-5 h-5" />
            Portfolio
          </Button>
        </Link>

        <Link href="mailto:your-email@example.com">
          <Button variant="outline"
            className="rounded-full cursor-pointer text-base h-11 w-32">
            <Mail className="w-5 h-5" />
            Email
          </Button>
        </Link>

      </div>

      <div className="w-full h-56 mt-4">
        <AboutPageMatterComponents />
      </div>
    </div>
  );
}
