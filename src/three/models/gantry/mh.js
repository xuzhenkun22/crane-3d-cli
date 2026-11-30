import { defineModel } from '../defineModel.js'
import { BEAM, OVERHANG } from '../../../configuration/optionPresets.js'

export default defineModel('gantry-mh', 'gantry', {}, [BEAM, OVERHANG])
