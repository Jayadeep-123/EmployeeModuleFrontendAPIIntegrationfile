import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
// Verify this path is correct for your project
import Dropdown from "widgets/Dropdown/Dropdown"; 
import styles from "./EmployeeFilter.module.css";

/* ------------------- API HOOKS ------------------- */

// 1. Fetch Cities (Port 9000) - Working
const useCities = () => {
  return useQuery({
    queryKey: ["cities"],
    queryFn: async () => {
      const { data } = await axios.get("http://localhost:9000/common/get/cities");
      return data;
    },
    refetchOnWindowFocus: false,
  });
};

// 2. Fetch Employee Types (Port 8080) - Debugging Added
const useEmployeeTypes = () => {
  return useQuery({
    queryKey: ["employeeTypes"],
    queryFn: async () => {
      console.log("Fetching Employee Types..."); // Debug Log
      try {
        const { data } = await axios.get(
          "http://localhost:8080/api/employeeModule/employee-type"
        );
        console.log("RAW TYPE DATA:", data); // <--- CHECK THIS LOG IN CONSOLE
        return data;
      } catch (error) {
        console.error("Employee Type API Failed:", error); // See if it's CORS or 404
        throw error;
      }
    },
    refetchOnWindowFocus: false,
  });
};

// 3. Fetch Campuses (Dependent on City ID)
const useCampuses = (cityId) => {
  return useQuery({
    queryKey: ["campuses", cityId],
    queryFn: async () => {
      const { data } = await axios.get(
        `http://localhost:8080/api/employeeModule/campuses/by-city?cityId=${cityId}`
      );
      return data;
    },
    enabled: !!cityId, 
    retry: false,
  });
};

/* ------------------- COMPONENT ------------------- */

const EmployeeFilter = ({ onSearch }) => {
  const [filters, setFilters] = useState({
    city: "",
    employeeType: "",
    campus: "",
  });

  const [selectedCityId, setSelectedCityId] = useState(null);

  // --- Call Hooks ---
  const { data: citiesData = [], isLoading: loadingCities } = useCities();
  const { data: employeeTypesData = [], isLoading: loadingTypes } = useEmployeeTypes();
  const { data: campusesData = [] } = useCampuses(selectedCityId);

  // --- Safe Data Mapping ---
  // We check multiple standard property names to ensure data appears
  const getNames = (data, priorityKey) => {
    if (!Array.isArray(data)) return [];
    return data.map((item) => 
      item[priorityKey] ||   // 1. Try specific key (e.g. cityNames)
      item.name ||           // 2. Try generic 'name'
      item.typeName ||       // 3. Try 'typeName'
      item.value ||          // 4. Try 'value'
      item.description ||    // 5. Try 'description'
      item                   // 6. Fallback to item itself if string
    );
  };

  const cityNames = getNames(citiesData, "cityName");
  const typeNames = getNames(employeeTypesData, "typeName"); 
  const campusNames = getNames(campusesData, "campusName");

  // --- Handlers ---
  const handleDropdownChange = (e) => {
    const { name, value } = e.target;

    setFilters((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "city") {
      // Find the city object to get its ID
      const selectedCityObj = citiesData.find((city) => 
         (city.cityName || city.name || city.city) === value
      );

      if (selectedCityObj) {
        setSelectedCityId(selectedCityObj.id);
        setFilters((prev) => ({ ...prev, campus: "" }));
      } else {
        setSelectedCityId(null);
      }
    }
  };

  const handleSearch = () => {
    if (onSearch) onSearch(filters);
  };

  return (
    <div className={styles.filterWrapper}>
      <h4 className={styles.title}>Filter</h4>

      {/* City Dropdown */}
      <div className={styles.field}>
        <Dropdown
          dropdownname="City"
          name="city"
          results={loadingCities ? ["Loading..."] : cityNames}
          value={filters.city}
          onChange={handleDropdownChange}
        />
      </div>

      {/* Employee Type Dropdown */}
      <div className={styles.field}>
        <Dropdown
          dropdownname="Employee Type"
          name="employeeType"
          results={loadingTypes ? ["Loading..."] : typeNames}
          value={filters.employeeType}
          onChange={handleDropdownChange}
        />
      </div>

      {/* Campus Dropdown */}
      <div className={styles.field}>
        <Dropdown
          dropdownname="Campus"
          name="campus"
          results={campusNames}
          value={filters.campus}
          onChange={handleDropdownChange}
        />
      </div>

      <button className={styles.searchBtn} onClick={handleSearch}>
        Search
      </button>
    </div>
  );
};

export default EmployeeFilter;