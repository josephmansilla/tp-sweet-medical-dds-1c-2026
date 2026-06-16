import ResourceList from "../resources/ResourceList";
import { resourcesConfig } from "../resources/resourcesConfig";

const Usuarios = () => {
    return <ResourceList {...resourcesConfig.usuarios} />;
};

export default Usuarios;