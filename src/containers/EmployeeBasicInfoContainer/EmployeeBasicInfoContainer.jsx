import { useParams } from "react-router-dom";
import Styles from "../EmployeeBasicInfoContainer/EmployeeBasicInfoContainer.module.css";
import BasicInfoHeader from "../../components/EmployeeOverViewScreens/EmployeeBasicInformation/EmployeeBasicInfoHeader";
import EmployeeBasicInfoContent from "../../components/EmployeeOverViewScreens/EmployeeBasicInformation/EmployeeBasicInfoContent";
import EmployeeCurrentInfo from "../../components/EmployeeOverViewScreens/EmployeeBasicInformation/EmployeeCurrentInfo";

const EmployeeBasicInfoContainer = () => {
  const { employeeId } = useParams();

  return (
    <div className={Styles.container}>
      <BasicInfoHeader />
      <div className={Styles.content}>
        <EmployeeBasicInfoContent employeeId={employeeId} />
        <EmployeeCurrentInfo employeeId={employeeId} />
      </div>
    </div>
  );
};

export default EmployeeBasicInfoContainer;
