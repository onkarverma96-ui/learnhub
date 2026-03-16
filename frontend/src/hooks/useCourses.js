import { useState, useEffect, useCallback } from "react";
import { getCourses } from "../services/api";

const useCourses = (initialParams = {}) => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({});
  const [params, setParams] = useState(initialParams);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await getCourses(params);
      if (data.success) {
        setCourses(data.courses);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Failed to fetch courses:", error);
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchCourses();
  }, [fetchCourses]);

  const updateParams = (newParams) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  };

  return { courses, loading, pagination, updateParams, refetch: fetchCourses };
};

export default useCourses;
