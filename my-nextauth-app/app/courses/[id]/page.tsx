"use client";

import { useState, useEffect, use } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Course {
  id: number;
  course_code: string;
  course_name: string;
  description: string;
  credits: number;
  instructor: string;
  semester: string;
  year: number;
  department: string;
  max_students: number;
  created_at: string;
  updated_at: string;
}

export default function CourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const { data: session, status } = useSession();
  const router = useRouter();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
    } else if (status === "authenticated") {
      fetchCourse();
    }
  }, [status]);

  const fetchCourse = async () => {
    try {
      const response = await fetch(`/api/courses/${resolvedParams.id}`);

      if (!response.ok) {
        throw new Error("Course not found");
      }

      const data = await response.json();
      setCourse(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this course?")) {
      return;
    }

    setDeleting(true);
    try {
      const response = await fetch(`/api/courses/${resolvedParams.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        router.push("/courses");
      } else {
        const data = await response.json();
        setError(data.error || "Failed to delete course");
      }
    } catch (error) {
      setError("Error deleting course");
    } finally {
      setDeleting(false);
    }
  };

  if (status === "loading" || loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        Loading...
      </div>
    );
  }

  if (!session) {
    return null;
  }

  if (error || !course) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
          {error || "Course not found"}
        </div>
        <Link href="/courses" className="text-blue-500 hover:text-blue-700">
          ← Back to Courses
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="mb-6">
        <Link href="/courses" className="text-blue-500 hover:text-blue-700">
          ← Back to Courses
        </Link>
      </div>

      <div className="bg-white rounded-lg shadow-lg p-8">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h1 className="text-3xl font-bold mb-2">{course.course_code}</h1>
            <h2 className="text-2xl text-gray-700 mb-4">
              {course.course_name}
            </h2>
          </div>
          <span className="text-lg bg-blue-100 text-blue-800 px-4 py-2 rounded font-semibold">
            {course.credits} Credits
          </span>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">
                Instructor
              </h3>
              <p className="text-lg text-gray-900">
                {course.instructor || "Not assigned"}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">
                Department
              </h3>
              <p className="text-lg text-gray-900">
                {course.department || "Not specified"}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">
                Semester
              </h3>
              <p className="text-lg text-gray-900">
                {course.semester} {course.year}
              </p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 mb-1">
                Max Students
              </h3>
              <p className="text-lg text-gray-900">
                {course.max_students || "Unlimited"}
              </p>
            </div>
          </div>

          {course.description && (
            <div className="mb-6">
              <h3 className="text-sm font-medium text-gray-500 mb-2">
                Description
              </h3>
              <p className="text-gray-900 leading-relaxed">
                {course.description}
              </p>
            </div>
          )}

          <div className="flex gap-4 mt-8 pt-6 border-t border-gray-200">
            <Link
              href={`/courses/edit/${course.id}`}
              className="flex-1 bg-blue-500 text-white px-6 py-3 rounded hover:bg-blue-600 text-center font-medium"
            >
              Edit Course
            </Link>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="flex-1 bg-red-500 text-white px-6 py-3 rounded hover:bg-red-600 disabled:bg-gray-400 disabled:cursor-not-allowed font-medium"
            >
              {deleting ? "Deleting..." : "Delete Course"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
