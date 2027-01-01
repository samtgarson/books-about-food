import { Container } from 'src/components/atoms/container'
import { Logo } from 'src/components/atoms/logo'
import { PageTitle } from 'src/components/atoms/page-title'

export default function NotFound() {
  return (
    <Container belowNav>
      <Logo className="w-24" />

      <PageTitle className="pb-8!">That page can&apos;t be found</PageTitle>
      <p>
        Apologies for any inconvenience, please check the link you clicked and
        try again.
      </p>
    </Container>
  )
}
