
import { useState } from 'react'
import {
    Badge,
    Box,
    Button,
    Heading,
    HStack,
    SimpleGrid,
    Stack,
    Text,
} from '@chakra-ui/react'
import { LuEye } from 'react-icons/lu'
import type { RiskDetails } from './RiskDetailsDialog'

interface RiskMatrixProps {
    risks: RiskDetails[]
    onViewRisk: (risk: RiskDetails) => void
}

function getRiskLevel(score: number) {
    if (score <= 4) return 'Low'
    if (score <= 9) return 'Medium'
    if (score <= 15) return 'High'
    return 'Critical'
}

function getRiskColor(level: string) {
    switch (level) {
        case 'Low':
            return 'green'
        case 'Medium':
            return 'yellow'
        case 'High':
            return 'orange'
        case 'Critical':
            return 'red'
        default:
            return 'gray'
    }
}

export default function RiskMatrix({
    risks,
    onViewRisk,
}: RiskMatrixProps) {
    const [selectedCell, setSelectedCell] = useState<{
        likelihood: number
        impact: number
    } | null>(null)

    const likelihoodLevels = [5, 4, 3, 2, 1]
    const impactLevels = [1, 2, 3, 4, 5]

    const selectedRisks = selectedCell
        ? risks.filter(
              (risk) =>
                  Number(risk.likelihood) === selectedCell.likelihood &&
                  Number(risk.impact) === selectedCell.impact
          )
        : []

    return (
        <Stack gap='4' w='100%'>
            <Box>
                <Heading fontSize='md' fontWeight='600'>
                    5×5 Risk Assessment Matrix
                </Heading>
                <Text color='fg.muted' fontSize='sm' mt='1'>
                    Select a matrix cell to view the risks assigned to that
                    Likelihood and Impact combination.
                </Text>
            </Box>

            <Box overflowX='auto'>
                <Box minW='520px'>
                    <Text
                        textAlign='center'
                        fontWeight='600'
                        fontSize='sm'
                        mb='2'
                    >
                        IMPACT →
                    </Text>

                    <HStack align='stretch' gap='2'>
                        <Stack
                            justify='space-around'
                            align='center'
                            minW='55px'
                        >
                            <Text
                                fontSize='xs'
                                fontWeight='600'
                                textAlign='center'
                                transform='rotate(-90deg)'
                                whiteSpace='nowrap'
                            >
                                LIKELIHOOD
                            </Text>
                        </Stack>

                        <Box flex='1'>
                            <SimpleGrid columns={5} gap='1'>
                                {impactLevels.map((impact) => (
                                    <Box
                                        key={impact}
                                        textAlign='center'
                                        py='2'
                                    >
                                        <Text fontWeight='700' fontSize='sm'>
                                            {impact}
                                        </Text>
                                    </Box>
                                ))}
                            </SimpleGrid>

                            {likelihoodLevels.map((likelihood) => (
                                <HStack
                                    key={likelihood}
                                    gap='1'
                                    mb='1'
                                    align='stretch'
                                >
                                    <Box
                                        minW='28px'
                                        justifyContent='center'
                                        display='flex'
                                        alignItems='center'
                                    >
                                        <Text fontWeight='700' fontSize='sm'>
                                            {likelihood}
                                        </Text>
                                    </Box>

                                    <SimpleGrid columns={5} gap='1' flex='1'>
                                        {impactLevels.map((impact) => {
                                            const score =
                                                likelihood * impact
                                            const level = getRiskLevel(score)
                                            const color = getRiskColor(level)

                                            const cellRisks = risks.filter(
                                                (risk) =>
                                                    Number(risk.likelihood) ===
                                                        likelihood &&
                                                    Number(risk.impact) ===
                                                        impact
                                            )

                                            const isSelected =
                                                selectedCell?.likelihood ===
                                                    likelihood &&
                                                selectedCell?.impact === impact

                                            return (
                                                <Button
                                                    key={`${likelihood}-${impact}`}
                                                    minW='0'
                                                    h='76px'
                                                    p='1'
                                                    display='flex'
                                                    flexDirection='column'
                                                    gap='1'
                                                    colorPalette={color}
                                                    variant={
                                                        isSelected
                                                            ? 'solid'
                                                            : 'subtle'
                                                    }
                                                    borderWidth={
                                                        isSelected ? '2px' : '1px'
                                                    }
                                                    borderColor={
                                                        isSelected
                                                            ? 'border.emphasized'
                                                            : 'transparent'
                                                    }
                                                    onClick={() =>
                                                        setSelectedCell({
                                                            likelihood,
                                                            impact,
                                                        })
                                                    }
                                                    aria-label={`Likelihood ${likelihood}, Impact ${impact}, Score ${score}, ${cellRisks.length} risks`}
                                                >
                                                    <Text
                                                        fontSize='lg'
                                                        fontWeight='700'
                                                    >
                                                        {score}
                                                    </Text>

                                                    <Text fontSize='xs'>
                                                        {cellRisks.length} risk
                                                        {cellRisks.length === 1
                                                            ? ''
                                                            : 's'}
                                                    </Text>
                                                </Button>
                                            )
                                        })}
                                    </SimpleGrid>
                                </HStack>
                            ))}
                        </Box>
                    </HStack>
                </Box>
            </Box>

            <HStack flexWrap='wrap' gap='3'>
                {['Low', 'Medium', 'High', 'Critical'].map((level) => (
                    <HStack key={level} gap='1'>
                        <Box
                            w='3'
                            h='3'
                            borderRadius='sm'
                            bg={`${getRiskColor(level)}.500`}
                        />
                        <Text fontSize='xs' color='fg.muted'>
                            {level}
                        </Text>
                    </HStack>
                ))}
            </HStack>

            <Box borderWidth='1px' borderRadius='md' p='3'>
                {selectedCell ? (
                    <Stack gap='3'>
                        <HStack justify='space-between' flexWrap='wrap'>
                            <Box>
                                <Heading fontSize='sm'>
                                    Selected Matrix Cell
                                </Heading>
                                <Text fontSize='sm' color='fg.muted' mt='1'>
                                    Likelihood {selectedCell.likelihood} ×
                                    Impact {selectedCell.impact}
                                </Text>
                            </Box>

                            <Badge
                                colorPalette={getRiskColor(
                                    getRiskLevel(
                                        selectedCell.likelihood *
                                            selectedCell.impact
                                    )
                                )}
                            >
                                Score{' '}
                                {selectedCell.likelihood *
                                    selectedCell.impact}{' '}
                                / 25
                            </Badge>
                        </HStack>

                        {selectedRisks.length === 0 ? (
                            <Text color='fg.muted' fontSize='sm'>
                                No risk records are assigned to this cell.
                            </Text>
                        ) : (
                            <Stack gap='2'>
                                {selectedRisks.map((risk) => (
                                    <Box
                                        key={risk.id}
                                        borderWidth='1px'
                                        borderRadius='md'
                                        p='3'
                                    >
                                        <Text
                                            fontWeight='600'
                                            fontSize='sm'
                                        >
                                            {risk.risk_title}
                                        </Text>

                                        <Text
                                            color='fg.muted'
                                            fontSize='xs'
                                            mt='1'
                                        >
                                            {risk.category} · {risk.status}
                                        </Text>

                                        <HStack
                                            justify='space-between'
                                            flexWrap='wrap'
                                            mt='2'
                                        >
                                            <Text
                                                fontSize='xs'
                                                color='fg.muted'
                                            >
                                                {risk.risk_score}/25 ·{' '}
                                                {risk.risk_level}
                                            </Text>

                                            <Button
                                                size='xs'
                                                variant='outline'
                                                onClick={() =>
                                                    onViewRisk(risk)
                                                }
                                            >
                                                <LuEye />
                                                View Details
                                            </Button>
                                        </HStack>
                                    </Box>
                                ))}
                            </Stack>
                        )}

                        <Button
                            size='sm'
                            variant='outline'
                            alignSelf='flex-start'
                            onClick={() => setSelectedCell(null)}
                        >
                            Clear Selection
                        </Button>
                    </Stack>
                ) : (
                    <Text color='fg.muted' fontSize='sm'>
                        Select any of the 25 cells to see its risk records.
                    </Text>
                )}
            </Box>
        </Stack>
    )
}
