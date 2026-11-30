import { defineModel } from '../defineModel.js'
import { BEAM, OVERHANG, LEGS } from '../../../configuration/optionPresets.js'

export default defineModel('gantry-mg', 'gantry', { double: true, winch: true }, [BEAM, OVERHANG, LEGS])
