import { connect } from 'react-redux';
import { getRolesData, createRole, updateRole, deleteRole, setRoleActive, resetStatus } from '../../store/actions';
import Roles from './components/Roles';

const mapStateToProps = (state: any) => ({
    data: state.roles.data,
    loading: state.roles.loading,
    error: state.roles.error,
    status: state.roles.status,
    view: state.roles.view,
    togglingId: state.roles.togglingId,
});

const mapDispatchToProps = {
    getRolesData,
    createRole,
    updateRole,
    deleteRole,
    setRoleActive,
    resetStatus,
};

export default connect(mapStateToProps, mapDispatchToProps)(Roles);
