import ResourceList from "../resources/ResourceList";
import { resourcesConfig } from "../resources/resourcesConfig";

const Planes = () => {
    return <ResourceList {...resourcesConfig.planes} />;
};

export default Planes;