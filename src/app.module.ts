
// // newer one"
// import { Module } from '@nestjs/common';
// import { GraphQLModule } from '@nestjs/graphql';
// import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
// import { MarketplaceResolver } from './marketplace/marketplace.resolver';
// import { join } from 'path';

// @Module({
//   imports: [
//     GraphQLModule.forRoot<ApolloDriverConfig>({
//       driver: ApolloDriver,
//       autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
//       playground: true,
//       // This ensures Apollo 4 works smoothly with NestJS 11
//       introspection: true, 
//     }),
//   ],
//   providers: [MarketplaceResolver],
// })
// export class AppModule {}


import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';

import { MarketplaceService } from './marketplace/marketplace.service';
import { ApplicationResolver, ProjectResolver, ReviewResolver, UserResolver } from './marketplace/marketplace.resolver';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      playground: true,
      introspection: true,
      context: ({ req }) => ({ req }),
    }),
  ],
  providers: [
    MarketplaceService,
    UserResolver,
    ProjectResolver,
    ApplicationResolver,
    ReviewResolver,
  ],
})
export class AppModule {}
