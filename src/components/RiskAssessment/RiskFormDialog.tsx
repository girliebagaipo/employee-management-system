
import { useState, type FormEvent } from 'react'
import {
    Box,
    Button,
    CloseButton,
    Dialog,
    Field,
    HStack,
    Input,
    Portal,
    SimpleGrid,
    Stack,
    Text,
    Textarea,
} from '@chakra-ui/react'

interface RiskFormValues {
    risk_title: string
    description: string
    category: string
    asset_name: string
    threat_description: string
    vulnerability_description: string
    likelihood: number
    impact: number
    treatment: string
    mitigation_plan: string
}

interface RiskFormDialogProps {
    open: boolean
    isEditing?: boolean
    initialValues?: RiskFormValues
    onClose: () => void
    onSubmit: (values: RiskFormValues) => Promise<void>
}

const INITIAL_VALUES: RiskFormValues = {
    risk_title: '',
    description: '',
    category: '',
    asset_name: '',
    threat_description: '',
    vulnerability_description: '',
    likelihood: 1,
    impact: 1,
    treatment: 'Mitigate',
    mitigation_plan: '',
}

function getRiskLevel(score: number) {
    if (score <= 4) return 'Low'
    if (score <= 9) return 'Medium'
    if (score <= 15) return 'High'
    return 'Critical'
}

function getRiskColor(level: string) {
    switch (level) {
        case 'Critical':
            return 'red.500'
        case 'High':
            return 'orange.500'
        case 'Medium':
            return 'yellow.600'
        default:
            return 'green.500'
    }
}

export default function RiskFormDialog({
    open,
    isEditing = false,
    initialValues,
    onClose,
    onSubmit,
}: RiskFormDialogProps) {
    const [values, setValues] = useState<RiskFormValues>({
        ...INITIAL_VALUES,
        ...(initialValues ?? {}),
    })

    const [saving, setSaving] = useState(false)
    const [error, setError] = useState('')

    const score = values.likelihood * values.impact
    const level = getRiskLevel(score)

    const updateField = <K extends keyof RiskFormValues>(
        key: K,
        value: RiskFormValues[K]
    ) => {
        setValues((previous) => ({
            ...previous,
            [key]: value,
        }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (saving) return

        if (
            !values.risk_title.trim() ||
            !values.description.trim() ||
            !values.category.trim() ||
            !values.asset_name.trim() ||
            !values.threat_description.trim() ||
            !values.vulnerability_description.trim() ||
            !values.mitigation_plan.trim()
        ) {
            setError('Please complete all required fields.')
            return
        }

        setSaving(true)
        setError('')

        try {
            await onSubmit({
                ...values,
                risk_title: values.risk_title.trim(),
                description: values.description.trim(),
                category: values.category.trim(),
                asset_name: values.asset_name.trim(),
                threat_description: values.threat_description.trim(),
                vulnerability_description:
                    values.vulnerability_description.trim(),
                mitigation_plan: values.mitigation_plan.trim(),
            })

            setValues({ ...INITIAL_VALUES })
            onClose()
        } catch (err) {
            console.error('Risk submission failed:', err)

            setError(
                err instanceof Error
                    ? err.message
                    : 'Unable to save risk. Please try again.'
            )
        } finally {
            setSaving(false)
        }
    }

    const selectStyle = {
        width: '100%',
        height: '40px',
        padding: '0 10px',
        border: '1px solid #CBD5E0',
        borderRadius: '6px',
        background: 'transparent',
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={(details) => {
                if (!details.open && !saving) onClose()
            }}
            placement='center'
            scrollBehavior='inside'
        >
            <Portal>
                <Dialog.Backdrop />

                <Dialog.Positioner px='1rem' py='1rem'>
                    <Dialog.Content
                        maxW='42rem'
                        maxH='calc(100dvh - 2rem)'
                        display='flex'
                        flexDirection='column'
                        overflow='hidden'
                        borderRadius='md'
                    >
                        <form
                            onSubmit={handleSubmit}
                            style={{
                                display: 'flex',
                                flexDirection: 'column',
                                minHeight: 0,
                                flex: 1,
                                overflow: 'hidden',
                            }}
                        >
                            {/* Dialog Header */}
                            <Dialog.Header flexShrink='0'>
                                <Dialog.Title fontSize='lg'>
                                    {isEditing ? 'Update Risk' : 'Add New Risk'}
                                </Dialog.Title>
                            </Dialog.Header>

                            {/* Scrollable Form Content */}
                            <Dialog.Body
                                flex='1'
                                minH='0'
                                overflowY='auto'
                                overscrollBehavior='contain'
                            >
                                <Stack gap='1rem'>

                                    {/* A. Risk Identification */}
                                    <Box>
                                        <Text fontWeight='600' fontSize='sm'>
                                            Risk Identification
                                        </Text>
                                        <Text fontSize='xs' color='fg.muted'>
                                            Identify the asset and the risk affecting it.
                                        </Text>
                                    </Box>

                                    <Field.Root required>
                                        <Field.Label>Risk Title *</Field.Label>
                                        <Input
                                            value={values.risk_title}
                                            onChange={(e) =>
                                                updateField('risk_title', e.target.value)
                                            }
                                            placeholder='e.g. Unauthorized access to employee records'
                                            disabled={saving}
                                        />
                                    </Field.Root>

                                    <Field.Root required>
                                        <Field.Label>Risk Category *</Field.Label>
                                        <Input
                                            value={values.category}
                                            onChange={(e) =>
                                                updateField('category', e.target.value)
                                            }
                                            placeholder='e.g. Security, Operational, Technical'
                                            disabled={saving}
                                        />
                                    </Field.Root>

                                    <Field.Root required>
                                        <Field.Label>Asset Name *</Field.Label>
                                        <Input
                                            value={values.asset_name}
                                            onChange={(e) =>
                                                updateField('asset_name', e.target.value)
                                            }
                                            placeholder='e.g. Employee Database'
                                            disabled={saving}
                                        />
                                        <Field.HelperText>
                                            Identify the system, information, equipment, or resource that needs protection.
                                        </Field.HelperText>
                                    </Field.Root>

                                    {/* B. Threat and Vulnerability Analysis */}
                                    <Box pt='2'>
                                        <Text fontWeight='600' fontSize='sm'>
                                            Threat and Vulnerability Analysis
                                        </Text>
                                        <Text fontSize='xs' color='fg.muted'>
                                            Identify what could cause harm and the weakness that could be exploited.
                                        </Text>
                                    </Box>

                                    <Field.Root required>
                                        <Field.Label>Threat Description *</Field.Label>
                                        <Textarea
                                            value={values.threat_description}
                                            onChange={(e) =>
                                                updateField('threat_description', e.target.value)
                                            }
                                            placeholder='e.g. An unauthorized person attempts to access employee records.'
                                            rows={3}
                                            disabled={saving}
                                        />
                                    </Field.Root>

                                    <Field.Root required>
                                        <Field.Label>Vulnerability Description *</Field.Label>
                                        <Textarea
                                            value={values.vulnerability_description}
                                            onChange={(e) =>
                                                updateField(
                                                    'vulnerability_description',
                                                    e.target.value
                                                )
                                            }
                                            placeholder='e.g. Weak passwords and lack of multi-factor authentication.'
                                            rows={3}
                                            disabled={saving}
                                        />
                                    </Field.Root>

                                    <Field.Root required>
                                        <Field.Label>Risk Description *</Field.Label>
                                        <Textarea
                                            value={values.description}
                                            onChange={(e) =>
                                                updateField('description', e.target.value)
                                            }
                                            placeholder='Explain how the threat could exploit the vulnerability and affect the asset.'
                                            rows={3}
                                            disabled={saving}
                                        />
                                    </Field.Root>

                                    {/* C. Risk Evaluation */}
                                    <Box pt='2'>
                                        <Text fontWeight='600' fontSize='sm'>
                                            Risk Evaluation
                                        </Text>
                                        <Text fontSize='xs' color='fg.muted'>
                                            Rate the likelihood and impact of the identified risk.
                                        </Text>
                                    </Box>

                                    <SimpleGrid columns={{ base: 1, sm: 2 }} gap='1rem'>
                                        <Field.Root required>
                                            <Field.Label>Likelihood (1–5)</Field.Label>
                                            <select
                                                value={values.likelihood}
                                                onChange={(e) =>
                                                    updateField(
                                                        'likelihood',
                                                        Number(e.target.value)
                                                    )
                                                }
                                                disabled={saving}
                                                style={selectStyle}
                                            >
                                                <option value={1}>1 - Rare</option>
                                                <option value={2}>2 - Unlikely</option>
                                                <option value={3}>3 - Possible</option>
                                                <option value={4}>4 - Likely</option>
                                                <option value={5}>5 - Almost Certain</option>
                                            </select>
                                        </Field.Root>

                                        <Field.Root required>
                                            <Field.Label>Impact (1–5)</Field.Label>
                                            <select
                                                value={values.impact}
                                                onChange={(e) =>
                                                    updateField(
                                                        'impact',
                                                        Number(e.target.value)
                                                    )
                                                }
                                                disabled={saving}
                                                style={selectStyle}
                                            >
                                                <option value={1}>1 - Negligible</option>
                                                <option value={2}>2 - Minor</option>
                                                <option value={3}>3 - Moderate</option>
                                                <option value={4}>4 - Major</option>
                                                <option value={5}>5 - Catastrophic</option>
                                            </select>
                                        </Field.Root>
                                    </SimpleGrid>

                                    {/* Automatic Risk Score */}
                                    <Box
                                        borderWidth='1px'
                                        borderRadius='md'
                                        p='3'
                                        bg='bg.subtle'
                                    >
                                        <Text fontSize='sm' color='fg.muted'>
                                            Automatically calculated risk score
                                        </Text>

                                        <HStack justify='space-between' mt='2'>
                                            <Text fontSize='2xl' fontWeight='700'>
                                                {score} / 25
                                            </Text>

                                            <Text
                                                fontWeight='700'
                                                color={getRiskColor(level)}
                                            >
                                                {level}
                                            </Text>
                                        </HStack>
                                    </Box>

                                    {/* D. Risk Treatment */}
                                    <Box pt='2'>
                                        <Text fontWeight='600' fontSize='sm'>
                                            Risk Treatment
                                        </Text>
                                        <Text fontSize='xs' color='fg.muted'>
                                            Select an appropriate strategy and explain how the risk will be addressed.
                                        </Text>
                                    </Box>

                                    <Field.Root required>
                                        <Field.Label>Risk Treatment Strategy *</Field.Label>
                                        <select
                                            value={values.treatment}
                                            onChange={(e) =>
                                                updateField('treatment', e.target.value)
                                            }
                                            disabled={saving}
                                            style={selectStyle}
                                        >
                                            <option value='Mitigate'>Mitigate</option>
                                            <option value='Transfer'>Transfer</option>
                                            <option value='Accept'>Accept</option>
                                            <option value='Avoid'>Avoid</option>
                                        </select>
                                    </Field.Root>

                                    <Field.Root required>
                                        <Field.Label>
                                            Mitigation / Treatment Plan *
                                        </Field.Label>
                                        <Textarea
                                            value={values.mitigation_plan}
                                            onChange={(e) =>
                                                updateField(
                                                    'mitigation_plan',
                                                    e.target.value
                                                )
                                            }
                                            placeholder='Explain how the selected treatment strategy will address the risk.'
                                            rows={3}
                                            disabled={saving}
                                        />
                                    </Field.Root>

                                    {error && (
                                        <Text color='red.500' fontSize='sm'>
                                            {error}
                                        </Text>
                                    )}
                                </Stack>
                            </Dialog.Body>

                            {/* Fixed Footer */}
                            <Dialog.Footer
                                gap='2'
                                flexShrink='0'
                                borderTopWidth='1px'
                                bg='bg.panel'
                            >
                                <Button
                                    type='button'
                                    variant='outline'
                                    onClick={onClose}
                                    disabled={saving}
                                >
                                    Cancel
                                </Button>

                                <Button
                                    type='submit'
                                    loading={saving}
                                    disabled={saving}
                                >
                                    {isEditing ? 'Save Changes' : 'Save Risk'}
                                </Button>
                            </Dialog.Footer>
                        </form>

                        <Dialog.CloseTrigger asChild>
                            <CloseButton size='sm' disabled={saving} />
                        </Dialog.CloseTrigger>
                    </Dialog.Content>
                </Dialog.Positioner>
            </Portal>
        </Dialog.Root>
    )
}
