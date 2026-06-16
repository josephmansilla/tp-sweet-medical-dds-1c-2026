import ResourceList from "../resources/ResourceList";
import { resourcesConfig } from "../resources/resourcesConfig";

const Medicos = () => {
    return <ResourceList {...resourcesConfig.medicos} />;
};

export default Medicos;