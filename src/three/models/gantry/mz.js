import { defineModel } from '../defineModel.js'
import { TRUSS_BEAM } from '../../../configuration/optionPresets.js'

export default defineModel('gantry-mz', 'gantry', { tool: 'grab', double: true, winch: true }, [TRUSS_BEAM])
